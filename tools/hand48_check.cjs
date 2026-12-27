#!/usr/bin/env node
/* 자리 물려받기(P48)·만차 층(P11) 검사(화면 없이): node tools/hand48_check.cjs [초]  — cars38_check 의 앞부분(일꾼 띄우기·겹침 검사)을 그대로 씀 */
const fs=require('fs'),path=require('path')
let head=fs.readFileSync(path.join(__dirname,'cars38_check.cjs'),'utf8').replace(/^#!.*\n/,'');head=head.slice(0,head.indexOf("say('처음 15:00'"))
const SEC=+(process.argv[2]||1500)
new Function('require','__dirname','process','SEC',head+`
let wait=0,jam=0
for(const fi of (process.argv[3]||'1,3').split(',').map(Number)){send({watch41:true});clk(780,true);send({fi});const f=S.floors[fi];f.watch41=true;let last=S.done48||0,open=0,seen=new Set
 for(let s=0;s<SEC;s+=.125){if(s%4===0)clk(780+(s*.3)%60,false);W.go(.125)
  for(const c of I.cars){if(c.wait48&&!seen.has(c)){seen.add(c);open++;if(open<4)say(fi,'기다림 시작',s.toFixed(0),'차',c.id,'칸',c.stall.id)}if(c.state==='in'&&c.wait>60&&c.v<.01&&!c.said){c.said=1;jam++;say('오래 멈춤',c.id,c.why,s|0)}}
  if((S.done48||0)>last){last=S.done48;const c=I.cars.find(c=>c.took48===S.time||c.took48>S.time-.2);if(last<6)say(fi,'물려받음',s.toFixed(0),c&&c.id,c&&c.stall.id)}
  while(S.log48?.length)say('놓음',s|0,JSON.stringify(S.log48.shift()));if((s*8)%8===0)look(fi+' '+(s|0))}
 let own=0;const live=new Set(I.cars.map(c=>c.slot));for(let q=0;q<I.own.length;q++)if(I.own[q]&&!live.has(I.own[q]))own++
 say(JSON.stringify(S.log48||[]));S.log48=[];say('층',fi,'기다린 차',open,'물려받은 차',S.done48||0,'주인 없는 길 칸',own);wait+=open}
send({fi:2});S.floors[2].watch41=true;t0=Date.now();clk(870,true);const f=S.floors[2];say('14:30',line(),'B4 빈칸',f.free,'/',f.room,(f.free/f.room).toFixed(3),'걸림',(Date.now()-t0)/1e3)
for(let s=0;s<90;s+=.125){if(s%4===0)clk(870+s*.3,false);W.go(.125);if(s%2===0)look('만차 '+(s|0))}
say('90초 뒤',line(),'B4 빈칸',f.free);out.length=0;for(let i=0;i<30&&!out.some(m=>m.mom41);i++)send({tick:.125,dt:.125,go:1});say('보냄',out.filter(m=>m.mom41).slice(-1).map(m=>JSON.stringify(m.mom41.post)).join())
clk(925,true);clk(930,false);say('15:30',line())
say('겹침 차',nCar,'사람',nPed,'문제',bad.length,'오래 멈춤',jam);bad.slice(0,8).forEach(x=>say(' -',x))
`)(require,__dirname,process,SEC)
