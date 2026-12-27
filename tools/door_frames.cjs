#!/usr/bin/env node
/* 문 뚫기 검사(느린 화면까지): node tools/door_frames.cjs <층> <dt: 30|.12|.25|r> [분 2] [시작값 121921]
   진짜 게임과 같은 순서: 한 장 시간 dt 를 0.25초 조각으로 나눠 sim.advance 를 부르고 마지막 조각만 그림(identity36.step 과 같음).
   그린 장마다 '그려진 몸 원(반지름 R=0.17 m, 자리 rx·ry)'과 '닫힌/덜 열린/도는 문짝 선분'이 겹쳤나를 셈.
     미닫이: 열린 만큼(v×폭)만 트임(두 짝 = 가운데부터, 한 짝 = 어느 쪽이든 몸이 들어가는 쪽이 있으면 안 겹침) · 여닫이·카드문: 경첩에서 도는 문짝 선분 · 방화문·그 밖(안 열리는 문) = 닫힌 선분
   같이 셈: 문 앞에서 20초 넘게 기다린 사람(문이 안 열려 갇힘) · 두 장 사이에 몸 가운데가 덜 열린 문턱을 넘어감(통과). dt = r 은 0.04~0.6초 불규칙.
   문 목록 = lab/people/doors/<층>.json 전부(움직이는 문 = floors/<층>.json F.doors). 승강기 문은 따로 적음(이 검사의 승강기는 가짜). 하나라도 있으면 끝값 1. CI=1 이면 닫힌 문 통과·문 앞 20초 기다림만 불합격으로 침(자동 시험 check.yml 걷기 단계) */
const fs=require('fs'),path=require('path'),ROOT=path.join(__dirname,'..'),SRC=path.join(ROOT,'lab/people/src'),{hypot,sin,cos,abs,min,max,sqrt}=Math
const [FL,MODE='30',MIN=2,SEED=121921]=process.argv.slice(2).map((v,i)=>i>1?+v:v),R=+(process.env.R||.17)
if(!FL){console.log('쓰기: node tools/door_frames.cjs <층> <30|.12|.25|r> [분] [시작값]');process.exit(2)}
const js=['body','attention','rig','shader','render','reach','touch','foodview','serve26','retail6','things','moving','hands','store6','push','machine','leaf6','doors','foodhall','props6','nav','motion','seats9','family6','party','sim','people'].filter(n=>fs.existsSync(path.join(SRC,n+'.js'))).map(n=>fs.readFileSync(path.join(SRC,n+'.js'),'utf8').replace(/if\(typeof module!=='undefined'\)module\.exports=.*$/m,'')).join('\n')
const E=new Function(js+'\nreturn {simulation,createTouch,carry6,createStore6,createFoodhall,serve26}')()
const d=JSON.parse(fs.readFileSync(path.join(ROOT,'lab/people/floors',FL+'.json'))),doors=JSON.parse(fs.readFileSync(path.join(ROOT,'lab/people/doors',FL+'.json'))),TD=(()=>{try{const w={};new Function('window',fs.readFileSync(path.join(ROOT,'lab/gpt/a26/packs/people-touch-'+FL+'.js'),'utf8'))(w);return w.PEOPLE_TOUCH[FL]}catch(e){return null}})()
const FOLK='FFMFMFFMFMFM'.split(''),DD={[FL]:d.D},PP={...d.P,floors:{[FL]:d.F}},gear=d.F.gear&&!d.F.retail,store=TD&&gear?E.createStore6(d.F,{ground:d.ground,floor:FL}):null;let tc=null,time=0
const call={},lift=process.env.NOLIFT?null:{open:id=>time>=call[id]&&time<call[id]+4.6?min(1,(time-call[id])/.8+.05):0,call:id=>{if(!(call[id]>time-6))call[id]=time+4}}
const s=E.simulation(DD,PP,d.guests||320,SEED,true,lift,FOLK,TD?{touch:tc=E.createTouch(TD,{onMove:(...v)=>store?.X.moved(...v)}),carry:(a,bag)=>E.carry6(a,{floor:FL,bag,ground:d.ground}),ext:store?E.serve26(store,{ground:d.ground}):undefined,food:gear?E.createFoodhall(DD,PP,{ground:d.ground,female:a=>FOLK[a.face6]==='F'}):null}:{})
const W=s.ways,live=new Map((W?.all||[]).map(q=>[q.i,q])),{doorMeter}=require('./door_meter.js'),M=doorMeter(doors,q=>live.get(q.i),R)
let seed=SEED>>>0;const rnd=()=>(seed=(seed*1664525+1013904223)>>>0)/4294967296,nextDt=()=>MODE==='r'?.04+rnd()*.56:MODE==='30'?1/30:+MODE;let simT=0
const held=new Map(),stuck=[];let longest={d:0};s.advance(0,FL,true);const t0=Date.now(),END=MIN*60;let side=0
while(simT<END){let n=nextDt();simT+=n
 do{const dt=min(n,.25);s.advance(dt,FL,n<=.25);n-=dt}while(n>1e-7)
 time=s.clock
 if(tc){tc.advance(s.clock);for(const [id,q] of tc.acts)s.roster[id-1].reach6=q.sample(s.clock,{});if(time-side>10){side=time;for(const q of tc.needs(s.clock,45))tc.fill(q)}}
 M.frame(s.active.filter(a=>a.f||a.ride6),time)
 if(process.env.DBG)for(const a of s.active)if(a.lock?.log&&!a.dbg7){a.dbg7=1;let b=null,bd=9;for(const q of W.all){const d=hypot(q.x-a.x,q.z-a.y);if(d<bd){bd=d;b=q}}const q=b;console.log('  갇힘',JSON.stringify(a.lock.log).slice(0,200),'| wait9w',a.wait9w?.i,'pre9',a.pre9,'leaf9',a.leaf9,'wxz',a.wx?.toFixed(2),a.wz?.toFixed(2),'blocked',a.blocked,'wait9',a.wait9,'| 가까운 문',q&&JSON.stringify({i:q.i,kind:q.kind,free:q.free,h:q.h,N:+((a.x-q.x)*q.n[0]+(a.y-q.z)*q.n[1]).toFixed(2),T:+((a.x-q.x)*q.u[0]+(a.y-q.z)*q.u[1]).toFixed(2),v:+q.v.toFixed(2),goal:q.goal,dir:q.dir,claim:q.claim&&[q.claim.a.id,q.claim.sg,+(time-q.claim.t).toFixed(1)],opener:q.opener&&[q.opener.a.id,+(time-q.opener.t).toFixed(1),q.opener.on],ok7:q.ok7,block7:q.block7,hit7:q.hit7,jam:q.jam,rev7:q.rev7?.id,wait7:q.wait7}))}
 for(const a of s.active){const q=a.wait9w||(time-(a.preAt??-99)<.3||time-(a.leafAt??-99)<.3?'arc':null);if(!q||!a.goal){held.delete(a);continue}const h=held.get(a)||held.set(a,{t:time}).get(a),d=time-h.t;if(d>longest.d)longest={d,id:a.id};if(d>20&&!h.said){h.said=1;stuck.push([+time.toFixed(1),a.id,a.role,a.state,[+a.x.toFixed(2),+a.y.toFixed(2)],q==='arc'?'arc':{i:q.i,kind:q.kind,free:q.free,v:+q.v.toFixed(2),goal:q.goal,dir:q.dir,claim:q.claim&&[q.claim.a.id,q.claim.sg,+(time-q.claim.t).toFixed(1)],opener:q.opener&&[q.opener.a.id,+(time-q.opener.t).toFixed(1),q.opener.on],ok7:q.ok7,block7:q.block7,hit7:q.hit7,jam:q.jam&&+q.jam.toFixed(1),rev7:q.rev7?.id,wait7:q.wait7,stuck:q.stuck}])}}}
const r=M.result(+(process.env.TOP||8)),{frames,all,tot,pass}=r
console.log(`[${FL}] dt=${MODE} ${MIN}분 ${frames}장 · 문 ${doors.length}개(움직임 ${live.size}) · 문턱 넘음 ${all}번 · 겹친 장 ${tot} · 닫힌 문 통과 ${pass}번 · ${((Date.now()-t0)/1000).toFixed(0)}초 걸림`)
console.log('  종류마다 겹친 장/사람·문 쌍:',JSON.stringify(r.hits),'| 통과 [넘음, 닫힌 채]:',JSON.stringify(r.cross))
for(const e of r.doors)console.log('  문',e.k,'겹친 장',e.n,'사람',e.ppl,'통과',e.pass,JSON.stringify(e.ex))
if(process.env.SUM)fs.appendFileSync(process.env.SUM,[FL,MODE,frames,all,tot,pass].join('\t')+'\n')
console.log('  문 앞에서 가장 오래 기다림 '+longest.d.toFixed(1)+'초 · 20초 넘게 기다린 사람 '+stuck.length);for(const v of stuck.slice(0,+(process.env.TOP||8)))console.log('  오래 기다림',JSON.stringify(v))
const fail=process.env.CI?pass+stuck.length:tot+pass+stuck.length;console.log(fail?'불합격':'합격',process.env.CI?'(닫힌 문 통과·문 앞 20초 기다림만 봄)':'');process.exitCode=fail?1:0
