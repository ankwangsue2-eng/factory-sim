// Node + Playwright. Run with "node QA/interaction.cjs [outputDirectory]".
// Local file only. The mobile run is Chrome touch emulation, not a phone benchmark.
'use strict';
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PW_MODULE||'playwright');
const home=path.resolve(__dirname,'..'),destination=path.resolve(process.argv[2]||__dirname);
const file=path.resolve(process.env.MODEL||home,'index.html');
const results={pass:false,browser:'',cases:[],errors:[],warnings:[],requests:[]};
const save=()=>fs.writeFileSync(path.join(destination,'interaction.json'),JSON.stringify(results,null,2));
fs.mkdirSync(destination,{recursive:true});
const runCase=async(browser,mobile)=>{
 const viewport=mobile?{width:390,height:844}:{width:1280,height:800};
 const context=await browser.newContext({viewport,isMobile:mobile,hasTouch:mobile,deviceScaleFactor:mobile?3:1,offline:true});
 const p=await context.newPage();
 const name=mobile?'touch-emulation':'desktop',run={name,viewport,checks:[],pass:false};
 results.cases.push(run);
 const error=message=>results.errors.push({name,message});
 const check=(item,pass,detail)=>{
   run.checks.push({item,pass:!!pass,detail});
   if(!pass){error(item);console.error(name,item,JSON.stringify(detail).slice(0,500))}
 };
 p.on('pageerror',e=>error(e.stack||e.message));
 p.on('console',m=>{
   if(m.type()==='error')error(m.text());
   if(m.type()==='warning')results.warnings.push({name,message:m.text()});
 });
 p.on('request',r=>{if(/^https?:/.test(r.url()))results.requests.push(r.url())});
 const wait=fn=>p.waitForFunction(fn,null,{timeout:16000});
 const settled=()=>wait(()=>!flight&&!dirty);
 const click=i=>p.evaluate(i=>nav.children[i].click(),i);
 const pose=()=>p.evaluate(()=>({az:angle,pitch,h:size,x:target.x,z:target.z}));
 const preset=async i=>{
   await click(i);await settled();
   const status=await p.evaluate(i=>{
     const [x,z,h,a,p,y]=views[i];
     return {index:view,label:nav.children[i].textContent.trim(),
       centreDelta:target.distanceTo(new V(x,y,z)),pitchDelta:Math.abs(pitch-p),
       yawDelta:Math.abs(Math.atan2(Math.sin(angle-a),Math.cos(angle-a))),
       heightDelta:Math.abs(size-h*Math.max(1,(i===6?1.045:[4,9,11,12].includes(i)?.91:1.13)*innerHeight/innerWidth))};
   },i);
   check('preset '+i,status.index===i&&Math.max(status.centreDelta,status.pitchDelta,status.yawDelta,status.heightDelta)<1e-5,status);
 };
 const labels=()=>p.evaluate(()=>{
   const q=S.getObjectByName('B5.print'),geo=q.geometry;
   const ids=new Set(geo.index.array.slice(0,geo.drawRange.count));
   const e=q.userData.entries.filter(l=>ids.has(l.first));
   const audit=signAudit();
   return {primary:e.filter(x=>x.state===1).length,alternate:e.filter(x=>x.state===2).length,
     debug:e.filter(x=>x.dbg).length,hiddenDebug:audit.debugSkipped,records:audit.records,
     liveErrorM:audit.maxLiveErrorM,overlaps:audit.overlaps.length,errors:audit.errors.slice(0,10)};
 });
 const structureState=()=>p.evaluate(()=>{
   const heights=new Set(),services=structure.services;
   let vertices=0;
   for(const [attr,indices] of structure.tall)for(const i of indices){heights.add(+attr.getY(i).toFixed(4));vertices++}
   return {ceiling,heights:[...heights],vertices,services:services.length,visible:services.filter(o=>o.visible).length};
 });
 const doorsState=()=>p.evaluate(()=>{
   const all=doors.concat(cubicles),pick=doors.find(d=>d.k==='wc');
   const displacement=d=>{
     let max=0;
     for(const l of d.parts)for(const b of l.parts){
       const a=b.stream.pos.array;
       for(let j=0;j<b.p.length;j+=3)max=Math.max(max,Math.hypot(a[b.start+j]-b.p[j],a[b.start+j+2]-b.p[j+2]));
     }
     return max;
   };
   const leaf=doors.filter(d=>d.k!=='open'),moved=leaf.filter(d=>displacement(d)>.18);
   return {testDoors,manual:pick.manual,individualDisplacementM:displacement(pick),
     moved:moved.length,panelsMoved:moved.reduce((sum,d)=>sum+d.parts.filter(l=>!l.seam&&displacement({parts:[l]})>.18).length,0),
     cabinCount:cubicles.length,cabinsMoved:cubicles.filter(d=>displacement(d)>.18).length,
     commandOpen:all.filter(d=>d.progress===1).length,errors:doorAudit().errors};
 });
 try{
   await p.goto(pathToFileURL(file).href,{waitUntil:'load',timeout:60000});
   const init=await p.evaluate(async()=>{
     await window.ready;
     const gl=R.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info');
     return {version:T.REVISION,renderer:ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),
       webgl2:R.capabilities.isWebGL2,dpr:R.getPixelRatio(),width:innerWidth,height:innerHeight,
       controls:nav.children.length,errors:window.quality.errors.slice(0,10)};
   });
   check('offline start',init.webgl2&&init.version==='147'&&init.dpr<=1.25&&init.width===viewport.width&&init.height===viewport.height&&init.controls>=19&&!init.errors.length,init);
   console.log(name,init.renderer);
   await wait(()=>clock>0);
   await click(14);
   const t=await p.evaluate(()=>clock);
   await preset(1);
   const frozen=await p.evaluate(()=>({paused,t:clock}));
   check('pause while changing camera',frozen.paused&&frozen.t===t,{start:t,end:frozen.t});
   const before=await pose();
   if(mobile){
     // True multitouch input lets Chrome allocate pointer IDs and pointer capture.
     const cdp=await context.newCDPSession(p);
     const touch=(type,points)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:points.map(([x,y],i)=>({x,y,id:i+1}))});
     await touch('touchStart',[[180,400]]);
     await touch('touchMove',[[230,425]]);
     await touch('touchEnd',[]);await settled();
     const rotated=await pose();
     check('one finger orbit',Math.abs(rotated.az-before.az)>.1&&Math.abs(rotated.pitch-before.pitch)>.05,{before,rotated});
     await touch('touchStart',[[125,400],[265,400]]);
     await touch('touchMove',[[95,420],[295,420]]);
     await touch('touchMove',[[65,440],[325,440]]);
     await touch('touchEnd',[]);await settled();
     const after=await pose();
     check('two finger pinch and pan',after.h<rotated.h*.8&&Math.hypot(after.x-rotated.x,after.z-rotated.z)>.1&&
       Math.abs(after.az-rotated.az)<.001&&await p.evaluate(()=>pts.size===0),{before:rotated,after});
     await cdp.detach();
   }else{
     await p.mouse.move(620,400);await p.mouse.down();await p.mouse.move(670,422,{steps:2});await p.mouse.up();await settled();
     const rotated=await pose();
     check('mouse orbit',Math.abs(rotated.az-before.az)>.1&&Math.abs(rotated.pitch-before.pitch)>.05,{before,rotated});
     await p.mouse.wheel(0,-200);await p.waitForFunction(h=>size<h*.9,rotated.h,{timeout:6000});await settled();
     const zoomed=await pose();check('wheel zoom',zoomed.h<rotated.h*.9,{before:rotated,after:zoomed});
     await p.mouse.down({button:'right'});await p.mouse.move(735,450,{steps:2});await p.mouse.up({button:'right'});await settled();
     const after=await pose();
     check('right mouse pan',Math.hypot(after.x-zoomed.x,after.z-zoomed.z)>.3&&Math.abs(after.az-zoomed.az)<.001,{before:zoomed,after});
     await p.mouse.dblclick(630,397,{delay:25});await wait(()=>flight!==null||size<8);await settled();
     const close=await pose();check('double click travel',close.h<after.h*.6,{before:after,after:close});
   }
   for(const i of mobile?[6,0,4]:[6,0,2,3,5,8,9,10,11,12,13,4])await preset(i);
   const normal=await labels();
   await click(17);await settled();const alt=await labels();
   await click(18);await settled();const debug=await labels();
   await click(18);await click(17);await settled();const restored=await labels();
   check('alternate pillar numbers',normal.primary>0&&!normal.alternate&&!alt.primary&&alt.alternate===normal.primary&&
     !restored.alternate&&restored.primary===normal.primary,{normal,alt,restored});
   check('debug label layer',!normal.debug&&debug.debug>0&&debug.debug+debug.hiddenDebug===37&&!restored.debug,debug);
   check('atlas, label positions and overlap',[normal,alt,debug,restored].every(a=>a.records===1236&&!a.errors.length&&!a.overlaps));
   const cut=await structureState();
   await click(15);await settled();const tall=await structureState();
   await click(15);await settled();const short=await structureState();
   check('ceiling, services and cut wall geometry',!cut.ceiling&&cut.heights.join()==='1.2'&&cut.vertices>0&&!cut.visible&&
     tall.ceiling&&tall.heights.join()==='4.5'&&tall.visible>0&&tall.visible===tall.services&&
     JSON.stringify(cut)===JSON.stringify(short),{cut,tall,short});
   await preset(7);
   const portal=await p.evaluate(()=>{
     const d=doors.find(d=>d.k==='wc'),v=new V(d.x,1.13,d.z).project(cam);
     const x=Math.round((v.x+1)*innerWidth/2),y=Math.round((1-v.y)*innerHeight/2);
     return {x,y,onCanvas:document.elementFromPoint(x,y)===el};
   });
   check('individual door hit target',portal.onCanvas,portal);
   const tap=()=>mobile?p.touchscreen.tap(portal.x,portal.y):p.mouse.click(portal.x,portal.y);
   const closed=await doorsState();
   await tap();await wait(()=>doors.find(d=>d.k==='wc').progress>.999);
   const opened=await doorsState(),movingInk=await labels();
   await tap();await wait(()=>doors.find(d=>d.k==='wc').progress<.001);
   const shut=await doorsState();
   check('individual leaf vertex motion and return',!closed.manual&&opened.manual&&opened.individualDisplacementM>1&&
     !shut.manual&&shut.individualDisplacementM<.00004&&!movingInk.errors.length,{closed,opened,shut,movingInk});
   await click(16);await wait(()=>doors.concat(cubicles).every(o=>o.progress>.9999));
   const all=await doorsState(),allInk=await labels();
   check('open all leaves and attached lettering',all.testDoors&&all.moved===66&&all.panelsMoved===101&&
     all.cabinsMoved===20&&!all.errors.length&&!allInk.errors.length,{all,allInk});
   await click(16);await wait(()=>doors.every(o=>o.progress<.0001));
   const reset=await doorsState();
   check('return to automatic operation',!reset.testDoors&&reset.moved===closed.moved&&reset.cabinsMoved===closed.cabinsMoved&&!reset.errors.length,reset);
   await click(14);await p.waitForFunction(t=>!paused&&clock>t,t,{timeout:12000});
   const last=await p.evaluate(()=>({t:clock,paused,gl:R.getContext().getError(),audit:signAudit().errors.slice(0,10)}));
   check('resume, final sign audit and WebGL status',last.t>t&&!last.paused&&!last.gl&&!last.audit.length,last);
   run.pass=run.checks.every(x=>x.pass)&&!results.errors.some(x=>x.name===name);
 }catch(e){error(String(e.stack));console.error(name,e)}
 finally{await context.close();save();console.log(name,run.pass,run.checks.length)}
};
(async()=>{
 const exe=process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe';
 const browser=await chromium.launch({headless:true,...(fs.existsSync(exe)?{executablePath:exe}:{}),
   args:['--disable-gpu-compositing','--enable-unsafe-swiftshader','--disable-background-timer-throttling',...(process.env.SWIFT?['--use-angle=swiftshader']:[])]});
 results.browser=browser.version();
 try{for(const mobile of [false,true])await runCase(browser,mobile)}
 finally{await browser.close()}
 results.pass=!results.requests.length&&!results.errors.length&&results.cases.length===2&&results.cases.every(x=>x.pass);
 save();if(!results.pass)process.exitCode=1;
})().catch(e=>{results.errors.push({message:String(e.stack)});save();console.error(e);process.exitCode=1});
