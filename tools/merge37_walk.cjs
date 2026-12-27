#!/usr/bin/env node
/* ANS merge37. Read live people-<floor>.js without rewriting seats.
   node tools/merge37_walk.cjs 4F --minutes 1 --seeds 1
   B1: node tools/people_store_check.cjs 1 320 121921 --whole */
const fs=require('fs'),path=require('path'),os=require('os'),vm=require('vm'),crypto=require('crypto'),{execFileSync}=require('child_process')
const ROOT=path.join(__dirname,'..'),A26=path.join(ROOT,'lab/gpt/a26'),SRC=path.join(ROOT,'lab/people/src')
const offSeat=require('./people_offseat.cjs')
const {hypot,sin,cos,atan2,abs,min,max,PI,round,ceil,floor}=Math
const args=process.argv.slice(2),opt=k=>{const i=args.indexOf('--'+k);return i<0?null:args[i+1]},has=k=>args.includes('--'+k)
const UPPER=require('./people_upper.cjs')
const FL=args[0],GUESTS=+(args[1]&&!args[1].startsWith('--')?args[1]:(()=>{try{return JSON.parse(fs.readFileSync(path.join(ROOT,'lab/people/floors',FL+'.json'))).guests}catch(e){return UPPER.plans[FL]?.[0]||320}})())/* 안 적으면 지금 게임에 든 수 그대로 */,MIN=+(opt('minutes')||10),SEEDS=+(opt('seeds')||3)
if(!/^(B[12]|\d+F)$/.test(FL||'')){console.log('쓰기: node tools/people_floor.cjs <B1|1F…17F> [손님 수] [--make]');process.exit(2)}
const N=FL==='B2'?18:FL==='B1'?0:parseInt(FL),pack=N===18?'parking':N?'floor-'+FL:'market'
const read=f=>{const local=path.join(A26,'packs',f+'.js');return fs.readFileSync(fs.existsSync(local)?local:path.join(A26,'packs',f+'.js'),'utf8')}
const r3=v=>round(v*1000)/1000
// ───────────────────────── 1. 게임 자료 읽기
function json(s,i){let d=0,q=false,j=i;for(;;j++){const c=s[j];if(q){if(c==='\\')j++;else if(c==='"')q=false}else if(c==='"')q=true;else if(c==='{'||c==='[')d++;else if((c==='}'||c===']')&&!--d)break}return JSON.parse(s.slice(i,j+1))}
const text=read(pack),retail=N>=2&&N<=6,upper=!!UPPER.plans[FL],strict=upper||retail
const FOLK=(()=>{try{const w={};new Function('window',read('people-body'))(w);const M=w.STAFF6_DATA.models;return Object.keys(M).filter(k=>M[k].sex&&!M[k].kid).map(k=>M[k].sex)}catch(e){return null}})()
// 동작 길이(초)만 흉내 냄. 진짜는 staff6.js 의 PLAY6
const PLAY={start:(w,n)=>({camera:6,wave:4,showClothes:9,tryShoes:13.2,taste:7,bow:3,giveBag:5,lowShelf:8,guide:6})[n]}
const js=['body','attention','rig','shader','render','reach','touch','foodview','serve26','retail6','things','moving','hands','store6','push','machine','doors','foods6','foodhall','table6','props6','nav','motion','seats9','family6','party','sim','people'].filter(n=>fs.existsSync(path.join(SRC,n+'.js'))).map(n=>fs.readFileSync(path.join(SRC,n+'.js'),'utf8').replace(/if\(typeof module!=='undefined'\)module\.exports=.*$/m,'')).join('\n')
const E=new Function(js+'\nreturn {buildNav,simulation,rng32,dsq,strideFoot,createTouch,carry6,createStore6,createFoodhall,serve26}')()

// Verify the live packs rather than regenerating data during this test.
const payload={}
new Function('window',read('people-'+FL))(payload)
const data=payload.PEOPLE_FLOOR[FL],scenes=data.F.upper
if(!data||data.guests!==GUESTS)throw Error('counts differ')
let bad=0,tc=null;const all=[],TD=(()=>{try{const w={};new Function('window',read('people-touch-'+FL))(w);return w.PEOPLE_TOUCH[FL]}catch(e){return null}})()
if(has('make')&&(MIN<=0||SEEDS<=+(opt('from')||0)||retail&&!TD))throw Error('검사 시간·시작값 또는 people-touch-'+FL+' 자료가 없습니다')
for(let k=+(opt("from")||0);k<SEEDS;k++){
 const store=TD&&data.F.gear?E.createStore6(data.F,{ground:data.ground,floor:FL}):null,s=E.simulation({[FL]:data.D},{...data.P,floors:{[FL]:data.F}},GUESTS,121921+k*977,has('log')?2:true,null,FOLK,TD?{family:has('family'),touch:tc=E.createTouch(JSON.parse(JSON.stringify(TD)),{onMove:(...v)=>store?.X.moved(...v)}),carry:(a,bag)=>E.carry6(a,strict?{floor:FL,bag,ground:data.ground,female:(FOLK||[])[a.face6]==='F'}:{floor:FL,bag}),ext:store?(FL==='1F'?store.ext:E.serve26(store,{ground:data.ground})):undefined,play:PLAY,food:data.F.gear&&!data.F.retail?E.createFoodhall({[FL]:data.D},{...data.P,floors:{[FL]:data.F}},{ground:data.ground,female:a=>(FOLK||[])[a.face6]==='F'}):null}:{family:has('family'),play:PLAY}),f=s.frames[FL],T0=Date.now(),v={n:0,cut:0,states:{}},unreach=new Set()
 for(const [n,list] of Object.entries({계산줄:f.shops.flatMap(o=>[...o.queue,...o.wait,o.pickup]),의자:data.F.seats,쉼:data.F.rests,구경:data.F.look,나감:data.F.portals.map(p=>p.out)}))for(const q of list)if(q&&f.nav.nearest(q[0],q[1],1.25,q[3],q[3]>=0?.18:0)<0)unreach.add(n+' '+q.slice(0,2))
 let mx=0,err=null,satMid=0;const crowd=Array(10).fill(0),crowd3=Array(15).fill(0);const real={n:0,body:0,tray:0,squat:0,twin:[0,0,0],near:[0,0,0],worst:9};const sat0=f.open.filter(v=>v.owner).length
 try{for(let i=0;i<MIN*60*20;i++){s.advance(1/20,FL,true);if(tc){tc.advance(s.clock);if(store||strict)for(const [id,q] of tc.acts)s.roster[id-1].reach6=q.sample(s.clock,{});if(strict?s.clock-(v.lastFill||0)>4:i%200===0){v.lastFill=s.clock;for(const q of tc.needs(s.clock,45))tc.fill(q)}}mx=max(mx,f.total);if(i%10===0&&i>200)for(const g of f.gates){let n=0,n3=0;for(const a of s.active)if(a.f===f&&a.role==='guest'&&!/^(look|sit|pay|line|bag|order|eat|menu)$/.test(a.state)){const d=hypot(a.rx-g.x,a.ry-g.z);if(d<2)n++;if(d<3.5)n3++}crowd[min(n,9)]++;crowd3[min(n3,14)]++}if(i===floor(MIN*600))satMid=f.open.filter(v=>v.owner&&v.owner.state==='eat').length
  if(f.family6)for(const g of f.family6.groups){const a=g.lead,q=g.t6||(g.t6={go:0,n:0,hand:0,cut:0});q.n++;q.go+=hypot(a.x-a.px,a.y-a.py)/2.5;if(g.plan.hand&&hypot(g.kids[0].rx-a.rx,g.kids[0].ry-a.ry)<.8)q.hand++
   if(a.pram6)for(const u of [.55,.82,1.12])if(!f.nav.free(a.rx+sin(a.pram6.ry)*u,a.ry+cos(a.pram6.ry)*u,.2)){q.cut++;break}} // 그려지는 유모차가 벽·매대에 닿나
  if(strict&&has('log')&&i%600===0)console.log('시뮬레이션',i/20,'초, 경과',(Date.now()-T0)/1000)
  // x 순서로 폭을 좁혀 각 쌍을 한 번만 비교한다. 모든 20 Hz 표본에서 40 cm 겹침과 벽 검사.
  const people=strict?s.active.filter(a=>a.f===f).sort((a,b)=>a.rx-b.rx):s.active
  if(strict||i%10===0)for(let ai=0;ai<people.length;ai++){const a=people[ai];if(a.f!==f)continue;v.n++;const ch=a.chair>=0?a.chair:a.pull4?a.pull4.index:-1;
   real.n++;const T6=a.tray&&a.sit4<.3,tx=a.rx+sin(a.ra)*.40,tz=a.ry+cos(a.ra)*.40;if(offSeat(a,f,s)){real.squat++;if(real.squat<4)console.log('의자 밖에서 앉음',a.id,a.state,a.chair,a.sit4.toFixed(2),a.rx.toFixed(2),a.ry.toFixed(2),a.seat9?.list[a.seat9.n]||'')}
   for(let bi=strict?ai+1:0;bi<people.length;bi++){const b=people[bi];if(b===a||b.f!==f)continue
    if(strict&&b.rx-a.rx>(i%10?1.3:6))break
    if(strict&&abs(a.ry-b.ry)>(i%10?1.3:6))continue
    const d=hypot(a.rx-b.rx,a.ry-b.ry);if((!strict||i%10===0)&&d<6&&a.role==='guest'&&b.role==='guest'&&(strict||b.id>a.id))for(const [k,R] of [1.5,3,6].entries())if(d<R){real.near[k]++;if(a.face6===b.face6&&a.face6!=null)real.twin[k]++}
    if(d<1.2){if(strict||b.id>a.id){real.worst=min(real.worst,d);if(d<.40)real.body++}if(T6&&b.sit4<.3&&hypot(tx-b.rx,tz-b.ry)<.27){real.tray++;if(has('log'))console.log('쟁반',a.state,a.goal?1:0,b.state,b.goal?1:0,d.toFixed(2),(arc(a.ra-a.a)).toFixed(2))}}}
   if(!a.slide7&&!f.nav.free(a.rx,a.ry,f.nav.tight(a.rx,a.ry,ch)?.165:.19,ch,!!a.slide9/* 앉은 채 같은 긴 의자 위에서 옮길 때 */)){if(has('log')&&v.cut<5)console.log('화면 충돌',s.clock,a.id,a.state,[a.rx,a.ry,a.x,a.y,a.px,a.py,ch,a.prevChair])
    v.cut++;v.states[a.state]=(v.states[a.state]||0)+1}}}}catch(e){err=e.stack.split('\n').slice(0,4).join(' ')}
 const r=s.report(),no=r.wall+r.swept+r.touch+r.jump+r.invalid+unreach.size+(err?1:0)+(strict?v.cut+real.body+(tc?.audit()||0):v.cut>v.n*.0005?1:0);if(no)bad++
 console.log(`  시작값 ${k+1}: ${no?'불합격':'합격'} | 몸통이 벽·물건 뚫음 ${r.wall} · 겹침 ${r.touch+r.swept} · 순간이동 ${r.jump} · 30초 갇힘 ${r.invalid} · 길 안 닿는 자리 ${unreach.size}${f.nav.strays?' · 길 밖에서 되돌아 나온 걸음 '+f.nav.strays:''} | 그리는 몸이 파고듦 ${v.cut}/${v.n}${v.cut?JSON.stringify(v.states):''} | 가장 오래 막힘 ${r.peakWait.toFixed(1)}s · 다시 정함 ${JSON.stringify(r.replans)}`)
 console.log(`     진짜 겹침(그리는 몸으로 잼, ${real.n}번 중): 몸통끼리 0.40 m 안 ${real.body} (가장 가까움 ${real.worst.toFixed(2)} m) · 쟁반이 남의 몸에 닿음 ${real.tray} · 의자에 오기 전 앉음 ${real.squat} · 이웃 둘이 같은 얼굴일 비율 1.5·3·6 m 안 ${real.near.map((n,k)=>(100*real.twin[k]/max(1,n)).toFixed(1)).join('·')}%`);console.log(`     앉아 먹는 사람 처음 ${sat0} 가운데 ${satMid} 끝 ${f.open.filter(v=>v.owner&&v.owner.state==='eat').length} / 의자 ${f.open.length}`);const mv=Object.entries(r.events).filter(e=>e[0].startsWith('동작 '));if(mv.length)console.log('     동작 '+mv.map(e=>e[0].slice(3)+' '+e[1]).join(' · '));console.log(`     직원 ${s.roles} + 손님 ${GUESTS} (층에 가장 많이 ${mx}명) · 식사 끝 ${r.done} · 계산 ${r.events.pay||0} · 구경 ${r.events.look||0} · 물건 만짐 ${['back','bag','feel'].map(k=>({back:'보고 놓음',bag:'담음',feel:'만지기'})[k]+' '+(r.events['만짐 '+k]||0)).join(', ')}${tc?' 주인 어긋남 '+tc.audit():''} · 나감 ${Object.values(r.transfer).reduce((a,b)=>a+b,0)} · 계산 시간 ${Date.now()-T0} ms${err?' · 오류 '+err:''}`)
 {
  const row={floor:FL,seed:121921+k*977,seconds:MIN*60,guests:scenes?.staffOnly?0:GUESTS,staff:s.roles+(scenes?.staffOnly?GUESTS:0),done:r.done,peak:mx,cells:f.nav.N,wall:r.wall,swept:r.swept,touch:r.touch,invalid:r.invalid,jump:r.jump,unreachable:unreach.size,rendered:v.n,cut:v.cut,overlap:real.body,tray:real.tray,earlySit:real.squat,closest:real.worst,wait:r.peakWait,events:r.events,transfer:r.transfer,ownership:tc?.audit(),error:err,pass:!no}
  console.log('CHECK '+JSON.stringify(row))
 }
 if(f.gates.length){const t=crowd.reduce((a,b)=>a+b,0)||1;console.log(`     입구 ${f.gates.length}곳 2 m 안 사람 수(물건 보는 사람 빼고): 6명부터 ${(100*crowd.slice(6).reduce((a,b)=>a+b,0)/t).toFixed(2)}% · 5명 ${(100*crowd[5]/t).toFixed(2)}% · 가장 많이 ${crowd.findLastIndex(n=>n)}명 · 3.5 m 안 가장 많이 ${crowd3.findLastIndex(n=>n)}명, 8명부터 ${(100*crowd3.slice(8).reduce((a,b)=>a+b,0)/t).toFixed(2)}% · 비켜 기다림 ${r.events['입구에서 비켜 기다림']||0}`)}
 if(f.family6)console.log('     가족 '+f.family6.groups.map(g=>g.plan.lead+(g.plan.pram?'+유모차':g.plan.belt?'+아기띠':'')+' 아이 '+g.kids.length+' 걸은 길 '+g.t6.go.toFixed(0)+' m'+(g.plan.hand?' 손잡음 '+(100*g.t6.hand/g.t6.n).toFixed(0)+'%':'')+(g.lead.pram6?' 유모차가 물건에 닿음 '+(100*g.t6.cut/g.t6.n).toFixed(2)+'%':'')).join(' · ')+' · 가장 멀리 떨어짐 '+(f.family6.stat.far||0).toFixed(1)+' m, 3 m 넘게 떨어진 시간 '+(f.family6.stat.apart||0).toFixed(1)+'초 · 어른이 기다림 '+f.family6.stat.wait+' · 다시 정함 '+f.family6.stat.again+' · 유모차 제자리 돌림 '+f.family6.stat.pivot)
 if(unreach.size)console.log('     '+[...unreach].slice(0,6).join(' | '))
}
process.exit(bad?1:0)
