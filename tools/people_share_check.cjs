#!/usr/bin/env node
/* 한 의자에 두 사람·의자 없이 앉음 검사(화면 없이): node tools/people_share_check.cjs <층> [분 5] [시작값]  (장부 17·25·27, 12/28)
   0.05초마다 그 층 모두를 봄: ① 앉은 두 사람의 몸 가운데가 0.42 m 안 ② 같은 의자 번호를 둘이 씀 ③ 앉은 자세인데 의자에서 0.62 m 넘게 떨어짐, 또는 일어나는 대본 없이 앉은 채 걸음 ④ 앉은 채 나타나거나 사라짐(탈것 빼고). 하나라도 있으면 끝값 1 */
const fs=require('fs'),path=require('path'),ROOT=path.join(__dirname,'..'),SRC=path.join(ROOT,'lab/people/src'),{hypot,sin,cos,abs,min,max}=Math
const [FL,MIN=5,SEED=121921]=process.argv.slice(2).map((v,i)=>i?+v:v),OLD=false
if(!FL){console.log('쓰기: node tools/people_share_check.cjs <층> [분] [시작값]');process.exit(2)}
const js=['body','attention','rig','shader','render','reach','touch','foodview','serve26','retail6','things','moving','hands','store6','push','machine','doors','foodhall','props6','nav','motion','seats9','family6','party','sim','people'].filter(n=>fs.existsSync(path.join(SRC,n+'.js'))).map(n=>fs.readFileSync(path.join(SRC,n+'.js'),'utf8').replace(/if\(typeof module!=='undefined'\)module\.exports=.*$/m,'')).join('\n')
const rules=require('./page_rules.cjs').load()// 화면과 같은 규칙
const E=new Function(js+'\nreturn {simulation,createTouch,carry6,createStore6,createFoodhall,serve26}')()
const d=JSON.parse(fs.readFileSync(path.join(ROOT,'lab/people/floors',FL+'.json'))),doors=JSON.parse(fs.readFileSync(path.join(ROOT,'lab/people/doors',FL+'.json'))),TD=(()=>{try{const w={};new Function('window',fs.readFileSync(path.join(ROOT,'lab/gpt/a26/packs/people-touch-'+FL+'.js'),'utf8'))(w);return w.PEOPLE_TOUCH[FL]}catch(e){return null}})()
if(OLD)delete d.F.doors
const FOLK='FFMFMFFMFMFM'.split(''),DD={[FL]:d.D},PP={...d.P,floors:{[FL]:d.F}},gear=d.F.gear,store=TD&&gear?E.createStore6(d.F,{ground:d.ground,floor:FL}):null;let tc=null,time=0
// 승강기 문: 부르면 4초 뒤 0.8초에 걸쳐 열려 4.6초(엔진의 시험용과 같음)
const call={},lift={open:id=>time>=call[id]&&time<call[id]+4.6?min(1,(time-call[id])/.8+.05):0,call:id=>{if(!(call[id]>time-6))call[id]=time+4}}
const s=E.simulation(DD,PP,d.guests||320,SEED,process.env.LOG?2:true,lift,FOLK,TD?{touch:tc=E.createTouch(TD,{onMove:(...v)=>store?.X.moved(...v)}),carry:(a,bag)=>E.carry6(a,{floor:FL,bag,ground:d.ground}),ext:store?E.serve26(store,{ground:d.ground}):undefined,food:gear&&!d.F.retail?E.createFoodhall(DD,PP,{ground:d.ground,female:a=>FOLK[a.face6]==='F'}):null}:{}),f=s.frames[FL]

rules.live(s,FL);s.advance(0,FL,true);const T={},was=new Map(),seen=new Set();let n=0,first=true
const say=(k,id,x)=>{T[k]=(T[k]||0)+1;if(!seen.has(k+id)&&seen.size<24){seen.add(k+id);console.log('  ',k,time.toFixed(1),...x)}},who=a=>`${a.id} ${a.role} ${a.state} 의자 ${a.chair} 자리 ${a.rx.toFixed(2)},${a.ry.toFixed(2)}${a.goal?' 가는 중':''}`
for(let i=0;i<MIN*1200;i++){rules.tick(1/20);s.advance(1/20,FL,true);time=s.clock;if(tc){tc.advance(s.clock);for(const [id,q] of tc.acts)s.roster[id-1].reach6=q.sample(s.clock,{});if(i%200===0)for(const q of tc.needs(s.clock,45))tc.fill(q)}
 const S=[],now=new Set();for(const a of s.active){if(a.f!==f||a.ride6||a.wc33||a.wheel36)continue;now.add(a);const sit=a.sit4>.3;if(!was.has(a)&&!first&&sit)say('앉은 채 나타남',a.id,[who(a)]);was.set(a,sit);if(!sit)continue
  S.push(a);n++;const c=d.D.chairs[a.chair>=0?a.chair:a.exitChair],D=c?hypot(c[0]-a.rx,c[1]-a.ry):9;if(!a.seat9&&!a.stool&&(D>.62||D>.25&&a.goal&&!a.rising9&&hypot(a.x-a.px,a.y-a.py)>.02&&hypot(a.x-(a.ox7??a.x),a.y-(a.oy7??a.y))>.02))say('의자 없이 앉음',a.id,[who(a),'의자까지 '+D.toFixed(2)]);a.ox7=a.x;a.oy7=a.y}
 for(const [a,sit] of was)if(!now.has(a)){if(sit&&!a.ride6&&!a.wc33)say('앉은 채 사라짐',a.id,[a.id,a.state,a.f&&a.f.key]);was.delete(a)}
 for(let p=0;p<S.length;p++)for(let q=0;q<p;q++){const a=S[p],b=S[q];if(abs(a.rx-b.rx)>.6||abs(a.ry-b.ry)>.6)continue;const D=hypot(a.rx-b.rx,a.ry-b.ry);if(D<.42)say('한 자리에 둘',a.id+'·'+b.id,[who(a),'|',who(b),'사이 '+D.toFixed(2)]);if(a.chair>=0&&a.chair===b.chair)say('같은 의자 번호',a.id+'·'+b.id,[who(a),'|',who(b)])}first=false}
const N=Object.values(T).reduce((a,b)=>a+b,0);console.log(`[${FL}] ${MIN}분 · 앉은 몸 잰 수 ${n} · `+(N?JSON.stringify(T)+' → 불합격':'모두 0 → 합격'));process.exit(N?1:0)
