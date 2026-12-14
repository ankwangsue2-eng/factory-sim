const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url'),crypto=require('crypto')
const home=path.resolve(__dirname,'..'),file=path.join(home,'index.html'),url=pathToFileURL(file).href
const poses=JSON.parse(fs.readFileSync(path.join(__dirname,'poses11.json'),'utf8'))
const options={executablePath:process.env.CHROME_PATH||'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--enable-webgl','--ignore-gpu-blocklist','--disable-background-networking','--no-sandbox']}
const data={sha256:crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'),renderer:'headless WebGL SwiftShader',errors:[]}
function save(){fs.writeFileSync(path.join(__dirname,'integration11.json'),JSON.stringify(data,null,1))}
const bad=m=>{data.errors.push(String(m).slice(0,260));console.warn(data.errors.at(-1))}
async function run(){
 const b=await chromium.launch(options)
 try{
 for(const mobile of [false,true]){
  const d=data[mobile?'phone':'pc']={}
  const pg=await b.newPage(mobile?{viewport:{width:390,height:844},deviceScaleFactor:3,isMobile:true,hasTouch:true}:{viewport:{width:1280,height:800}})
  pg.on('pageerror',e=>bad(e.stack||e))
  pg.on('console',m=>{if(m.type()==='error'||m.type()==='warning'&&/shader|program|WebGL.*INVALID/.test(m.text()))bad(m.text())})
  await pg.route(/^https?:/,r=>r.abort())
  await pg.goto(url+(mobile?'':'?debug'),{timeout:120000})
  d.boot=await pg.evaluate(async()=>{
    if(!await window.ready)throw Error('startup')
    paused=true;view=-2;armed=false;follow=null;dirty=false
    return {width:el.width,height:el.height,ms:boot.stats.firstPaintMs,errors:quality.errors,displays:CINEMA.displays,courtyard:quality.building?.courtyard?.count}
  })
  console.log(mobile,'startup',d.boot.ms,d.boot.width,d.boot.displays.length);save()
  d.cinema=await pg.evaluate(async(mobile)=>{
   let f=await enterFloor('1F'),C=f.C;paused=true;view=-2;armed=false;follow=null
   const hatch=C.doors.find(d=>d.id==='H3W')
   hatch.setOpen(1);const raised=hatch.clearHeight;hatch.setOpen(0)
   return {ready:f.quality,raised,base:hatch.clearHeight,actors:C.nav.actors.length,stats:C.stats,seats:C.halls.map(h=>[h.id,C.seats.filter(q=>q[0]===h.id).length,C.wheelchairSeats.filter(q=>q[0]===h.id).length]),wc:C.service.wc,esc:C.service.escalators,lifts:C.service.elevators,door:C.doors.map(d=>[d.id,d.x,d.y,d.h]),gl:R.getContext().getError(),initial:f.high,home:readPose()}
  },mobile)
  if(!mobile){
   data.nav=await pg.evaluate(()=>B5.C.nav.check(600))
   fs.writeFileSync(path.join(__dirname,'actual-check.json'),JSON.stringify(data.nav,null,1))
   console.log('sim',data.nav.tickets,data.nav.entered,data.nav.departed,data.nav.wallHits)
  }
  save()
  d.switch=await pg.evaluate(()=>{
    let f=B5,q=[f.high];const click=key=>document.getElementById(key).click()
    const p=new T.Vector3(...CINEMA_PLAN.world(55,25,8)).project(cam),x=(1+p.x)*innerWidth/2,y=(1-p.y)*innerHeight/2
    const send=(key,id=1)=>el.dispatchEvent(new PointerEvent('pointer'+key,{pointerType:'touch',pointerId:id,isPrimary:id===1,button:0,clientX:x+id,clientY:y,bubbles:true}))
    send('down');send('down',2);send('up',2);send('up');q.push(f.high)
    send('down');send('up');q.push(f.high)
    if(!f.high)click('film-flip')
    q.push(f.high);click('film-flip');q.push(f.high)
    return q
  })
  console.log('switch',d.switch)
  d.cases=await pg.evaluate(async({tests,mobile})=>{
   const f=B5,C=f.C,rows=[]
   paused=true;armed=false;follow=null;view=-2
   await Promise.all(C.screens.filter(s=>s.video&&s.video.readyState<2).map(s=>new Promise(r=>{s.video.addEventListener('loadeddata',r,{once:true});setTimeout(r,2800)})))
   const rec=(key,p,low,night,lid)=>{
    setDay(night?2:0);if(f.high===low)f.toggle();if(f.lid!==lid)f.toggleLid()
    setPose(p);f.pose(p);dirty=false
    const r=f.render(5),o=C.nav.stats.draw
    rows.push([key,r.base.triangles+r.moving.triangles,r.base.calls+r.moving.calls,o.visible,o.current,!!low,+night,+lid,R.getContext().getError()])
   }
   for(const q of tests.filter(v=>v.level==='1F'&&(!mobile||['full','low','tickets','hall1','queue','hall2','pram'].includes(v.key))))rec(q.key,q.p,!!q.low,false,false)
   for(const low of [false,true])for(let i=0;i<4;i++)rec('home'+i,CINEMA.home('1F'),low,!!(i%2),i>=2)
   if(!mobile)for(let z of [11,14,24,38,51])for(let a of [.0,1.05])rec('sweep'+z,[300,2,z<15?8.6:-10,a,.88,z],false,false,false)
   return rows
  },{tests:poses,mobile})
  console.log('max',d.cases.sort((a,b)=>b[1]-a[1])[0],Math.max(...d.cases.map(x=>x[2])));save()
  d.play=await pg.evaluate(async()=>{
   let f=B5,C=f.C,u=5
   let stats=[];setDay(0)
   async function frame(k,p,low){
    if(f.high===low)f.toggle();if(f.lid)f.toggleLid()
    setPose(p);f.pose(p);paused=false;f.render(u+=.1);paused=true
    if(k==='both')await Promise.all(C.screens.filter(s=>s.video).map(s=>new Promise(resolve=>{
      const t=performance.now()
      const check=()=>s.video.readyState>=2&&s.video.currentTime>.04||performance.now()>10000?resolve():setTimeout(check,90)
      check()
    })))
    await new Promise(r=>setTimeout(r,390))
    paused=false;let info=f.render(u+=.31);paused=true
    stats.push({k,triangles:info.base.triangles+info.moving.triangles,calls:info.base.calls+info.moving.calls,video:C.screens.map(s=>[s.id,s.mode,s.video?.paused,s.video?.readyState,s.video?.currentTime,s.glow.intensity,s.visible])})
   }
   await frame('both',CINEMA.home('1F'),true)
   await frame('upper',CINEMA.home('1F'),false)
   await frame('away',[301.67,1.46,8.58,-.384,.489,7.306],false)
   return stats
  })
  console.log('movie',d.play.map(r=>[r.calls,r.video.filter(v=>v[2]===false).length]));save()
  d.changes=await pg.evaluate(async(mobile)=>{
   let rows=[]
   for(let k of mobile?['4F']:['2F','3F','4F','B1','1F']){
    let f=await enterFloor(k)
    let p=k==='B1'?[301.5,1.5,9.3,3.14,1.08,24.5]:CINEMA.home(k)
    setPose(p);f.pose(p);let t=f.render(11)
    let d={k,errors:f.quality.errors,calls:t.base.calls,moving:t.moving?.calls}
    if(k==='B1'){
     d.gate=f.C.stats;d.hooks=f.C.hooks.length
     let watched=[];let render=R.render
     R.render=function(s,c){let o=s.getObjectByName('Coupled escalators · gate');if(o)watched.push(o.geometry.attributes.position.version);return render.call(this,s,c)}
     f.render(11.4);f.render(12.8);d.motion=watched;R.render=render
    }
    if(k==='4F'){
     let bb=new T.Box3().setFromObject(f.C.scene)
     d.top=bb.max.y;d.ports=CINEMA_PLAN.ports;d.lifts=CINEMA_PLAN.liftDoors;d.core=CINEMA_PLAN.coreDoor
    }
    d.gl=R.getContext().getError();rows.push(d)
   }
   leaveB5();paused=true
   rows.push({outside:!lower&&activeKey===null,gl:R.getContext().getError()})
   return rows
  },mobile)
  console.log('levels',d.changes.map(r=>r.top??r.motion??r.k??r.outside));save()
  await pg.close()
 }
 }finally{await b.close();save()}
}
run().catch(e=>{bad(e.stack);save();process.exitCode=1})
