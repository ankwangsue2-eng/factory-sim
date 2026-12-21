let chromium;try{({chromium}=require('playwright'))}catch(e){({chromium}=require('/opt/node22/lib/node_modules/playwright'))}
const fs=require('fs');const [view,N,shotEvery,tag]=[process.argv[2],+process.argv[3],+process.argv[4],process.argv[5]];
(async()=>{const b=await chromium.launch({headless:true,executablePath:'/usr/bin/google-chrome',args:['--enable-webgl','--ignore-gpu-blocklist','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:480,height:877}});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto('http://127.0.0.1:8841/index.html?guests=459',{timeout:300000});await p.waitForFunction(()=>window.__HOST,null,{timeout:300000});await p.waitForTimeout(3000);
await p.evaluate(v=>{__HOST.preset(v);},view);
// warm up with real advance 6 s sim
await p.evaluate(()=>{__HOST.pause(true);for(let i=0;i<180;i++)PEOPLE.advance(1/30);__HOST.draw();window.__REC={on:true,frames:[]}});
for(let i=0;i<N;i++){await p.evaluate(()=>{PEOPLE.advance(1/30);__HOST.draw()});
 if(shotEvery&&i%shotEvery===0)await p.screenshot({path:`out/${tag}_${String(i).padStart(3,'0')}.png`});}
const fr=await p.evaluate(()=>window.__REC.frames);fs.writeFileSync(`out/${tag}.json`,JSON.stringify(fr));
console.log(tag,'frames',fr.length,'errs',errs.length,errs.slice(0,3));await b.close()})()
