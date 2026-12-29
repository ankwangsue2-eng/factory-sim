#!/usr/bin/env node
/* 문 통과 검사(화면 없이): node tools/people_door_check.cjs <층> [분 10] [시작값 121921] [--옛]
   그려지는 몸의 한가운데가 문 자리를 지나는 순간마다 그 문이 얼마나 열려 있었나를 봄. 덜 열린 문을 지나면 "닫힌 문 통과".
   문 목록 = lab/people/doors/<층>.json(tools/people_floor.cjs 가 층 자료에서 뽑음). --옛 = 문 부품을 끄고(문은 늘 닫힘) 지금까지 몇 번 뚫었나 셈.
   같이 봄: 열린 문짝이 몸을 뚫음(중심에서 0.15 m 안) · 문 앞에서 기다린 때 · 문마다 연 횟수 · 겹침 · 순간이동 · 30초 갇힘. 하나라도 있으면 끝값 1 */
const fs=require('fs'),path=require('path'),ROOT=path.join(__dirname,'..'),SRC=path.join(ROOT,'lab/people/src'),{hypot,sin,cos,abs,min,max}=Math
const args=process.argv.slice(2),OLD=args.includes('--옛'),[FL,MIN=10,SEED=121921]=args.filter(a=>!a.startsWith('--')).map((v,i)=>i?+v:v)
if(!FL){console.log('쓰기: node tools/people_door_check.cjs <층> [분] [시작값] [--옛]');process.exit(2)}
const js=['body','attention','rig','shader','render','reach','touch','foodview','serve26','retail6','things','moving','hands','store6','push','machine','doors','foodhall','props6','nav','motion','seats9','family6','party','sim','people'].filter(n=>fs.existsSync(path.join(SRC,n+'.js'))).map(n=>fs.readFileSync(path.join(SRC,n+'.js'),'utf8').replace(/if\(typeof module!=='undefined'\)module\.exports=.*$/m,'')).join('\n')
const rules=require('./page_rules.cjs').load()// 화면과 같은 규칙
const E=new Function(js+'\nreturn {simulation,createTouch,carry6,createStore6,createFoodhall,serve26}')()
const d=JSON.parse(fs.readFileSync(path.join(ROOT,'lab/people/floors',FL+'.json'))),doors=JSON.parse(fs.readFileSync(path.join(ROOT,'lab/people/doors',FL+'.json'))),TD=(()=>{try{const w={};new Function('window',fs.readFileSync(path.join(ROOT,'lab/gpt/a26/packs/people-touch-'+FL+'.js'),'utf8'))(w);return w.PEOPLE_TOUCH[FL]}catch(e){return null}})()
if(OLD)delete d.F.doors
const FOLK='FFMFMFFMFMFM'.split(''),DD={[FL]:d.D},PP={...d.P,floors:{[FL]:d.F}},gear=d.F.gear,store=TD&&gear?E.createStore6(d.F,{ground:d.ground,floor:FL}):null;let tc=null,time=0
// 승강기 문: 부르면 4초 뒤 0.8초에 걸쳐 열려 4.6초(엔진의 시험용과 같음)
const call={},lift={open:id=>time>=call[id]&&time<call[id]+4.6?min(1,(time-call[id])/.8+.05):0,call:id=>{if(!(call[id]>time-6))call[id]=time+4}}
const s=E.simulation(DD,PP,d.guests||320,SEED,process.env.LOG?2:true,lift,FOLK,TD?{touch:tc=E.createTouch(TD,{onMove:(...v)=>store?.X.moved(...v)}),carry:(a,bag)=>E.carry6(a,{floor:FL,bag,ground:d.ground}),ext:store?E.serve26(store,{ground:d.ground}):undefined,food:gear&&!d.F.retail?E.createFoodhall(DD,PP,{ground:d.ground,female:a=>FOLK[a.face6]==='F'}):null}:{}),f=s.frames[FL]
const W=s.ways,live=new Map((W?.all||[]).map(q=>[q.i,q])),was=new Map(),n={},shut=[],leafHit=new Map(),used={};let cross=0
const state=(q,a)=>{const w=live.get(q.i);if(w)return W.open(w);return q.kind==='open'||q.kind==='held'?1:q.kind==='ev'?(a.ride6?.port?.id?lift.open(a.ride6.port.id):0):0}
rules.live(s,FL);s.advance(0,FL,true);const t0=Date.now()
for(let i=0;i<MIN*1200;i++){rules.tick(1/20);s.advance(1/20,FL,true);time=s.clock;if(tc){tc.advance(s.clock);for(const [id,q] of tc.acts)s.roster[id-1].reach6=q.sample(s.clock,{});if(i%200===0)for(const q of tc.needs(s.clock,45))tc.fill(q)}
 for(const a of s.active){if(!a.f&&!a.ride6){was.delete(a);continue}const p=was.get(a),x=a.rx,z=a.ry;was.set(a,[x,z]);if(!p||hypot(x-p[0],z-p[1])>.8)continue
  for(const q of doors){if(abs(q.x-x)>2.6||abs(q.z-z)>2.6)continue
   const L=(X,Z)=>[(X-q.x)*q.u[0]+(Z-q.z)*q.u[1],(X-q.x)*q.n[0]+(Z-q.z)*q.n[1]],A=L(...p),B=L(x,z)
   if(A[1]*B[1]<0||A[1]!==0&&B[1]===0){const T=A[0]+(B[0]-A[0])*abs(A[1])/(abs(A[1])+abs(B[1])||1);if(abs(T)<=q.w/2+.02){cross++;const o=state(q,a),w=live.get(q.i),need=q.kind==='card'?.35:w?.free?.7:.8/* 미는 문은 몸 앞에서 손이 열어 가므로 몸 가운데가 문턱일 때 반쯤 */;n[q.kind]??=[0,0];n[q.kind][0]++;used[q.i]=(used[q.i]||0)+1;if(o<need){n[q.kind][1]++;shut.push([time.toFixed(1),q.i,q.kind,q.name.slice(0,22),a.role,a.state,'열림 '+o.toFixed(2)])}}}
   // 여닫이 문짝(한 짝씩)과 몸
   const w=live.get(q.i);if(w&&(q.kind==='swing'||q.kind==='card'))for(const j of [0,1]){if(q.pair<2&&j||w.slide)continue;const th=q.kind==='card'?w.th[j]:w.v*1.534;if(th<.03)continue;const g=q.pair<2?w.leaf||w.h||-1:j?1:-1,h=g*(q.w/2-.042),l=(q.w-.084)/q.pair,D=[-g*cos(th),sin(th)*(w.dir||1)],k=max(0,min(l,(B[0]-h)*D[0]+B[1]*D[1])),e=hypot(B[0]-h-D[0]*k,B[1]-D[1]*k);if(e<.15){const key=q.i+'/'+a.id;if(!leafHit.has(key)||leafHit.get(key)[0]>e)leafHit.set(key,[e,time.toFixed(1),a.role,a.state,th.toFixed(2),B.map(v=>v.toFixed(2)).join()])}}}}}
const r=s.report(),bad=shut.length+leafHit.size+r.touch+r.swept+r.jump+r.invalid+r.wall
console.log(`[${FL}] ${MIN}분 ${OLD?'(문 부품 끔) ':''}문 ${doors.length}개 · 문 지나감 ${cross}번 · 닫힌 문 통과 ${shut.length}번 · 문짝이 몸을 뚫음 ${leafHit.size} | 벽 ${r.wall} 겹침 ${r.touch+r.swept} 순간이동 ${r.jump} 30초 갇힘 ${r.invalid} · ${((Date.now()-t0)/1000).toFixed(0)}초 걸림`)
const NAME={slide:'자동 미닫이',swing:'자동 여닫이',card:'직원 카드문',fire:'방화문(닫힘)',exit:'피난·반입문',open:'늘 열린 입구',held:'평소 열린 방화문',ev:'승강기',shut:'그 밖'}
console.log('  종류마다 [지나감, 닫힌 채]:',Object.entries(n).map(([k,v])=>`${NAME[k]} ${v.join('/')}`).join(' · '));if(W)console.log('  문 일:',JSON.stringify(W.stat),'손 못 닿음',W.hands.stat.miss+'/'+W.hands.stat.n,JSON.stringify(W.hands.stat.far))
const by={};for(const v of shut)(by[v[1]+' '+v[2]+' '+v[3]]??=[]).push(v);for(const k in by)console.log('  닫힌 문',k,by[k].length+'번',JSON.stringify(by[k][0]));for(const [k,v] of [...leafHit].slice(0,6))console.log('  문짝↔몸',k,JSON.stringify(v))
console.log(bad?'불합격':'합격');process.exitCode=bad?1:0
