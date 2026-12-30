#!/usr/bin/env node
/* 영화관·가운데 마당 사람(packs/cinema6.js·garden6.js)이 매장 사람과 같은 층에서 부딪히지 않나.
   게임과 똑같이 Cinema6.install() 로 붙이고, 화면 없이 돌림.  node tools/people_center_check.cjs 7F [초=60] [시작값=121921] */
const fs=require('fs'),path=require('path'),R=path.resolve(__dirname,'..'),PK=path.join(R,'lab/gpt/a26/packs'),SRC=path.join(R,'lab/people/src')
const [FL='1F',SEC='60',SEED='121921']=process.argv.slice(2),{hypot,min,max}=Math,G=globalThis
G.window=G;G.location={search:'?people=1'};G.THREE=require(path.join(R,'lab/gpt/a26/B5/src/three.js'))
const run=n=>new Function('window','globalThis',fs.readFileSync(path.join(PK,n+'.js'),'utf8'))(G,G)
run('people-body');run('people-'+FL);if(/^[1-6]F$/.test(FL))run('people-touch-'+FL)
const js=['body','attention','rig','shader','render','reach','touch','foodview','serve26','things','moving','hands','store6','push','machine','doors','foodhall','props6','nav','motion','seats9','family6','party','sim','people'].map(n=>fs.readFileSync(path.join(SRC,n+'.js'),'utf8').replace(/if\(typeof module!=='undefined'\)module\.exports=.*$/m,'')).join('\n')
const E=new Function(js+'\nreturn {simulation,createTouch,carry6}')(),M=G.STAFF6_DATA.models,folk=Object.keys(M).filter(k=>M[k].sex&&!M[k].kid).map(k=>M[k].sex)
let s,tc
G.People6={live:null};G.People6Kit={dress(){},setup(){}}
G.Life20={advance(dt){s.advance(dt,FL,true);if(tc){tc.advance(s.clock);for(const q of tc.needs(s.clock,45))tc.fill(q)}},paint(){},onFloor(key){const q=structuredClone(G.PEOPLE_FLOOR[key]);tc=G.PEOPLE_TOUCH?.[key]?E.createTouch(structuredClone(G.PEOPLE_TOUCH[key])):null
 s=E.simulation({[key]:q.D},{...q.P,floors:{[key]:q.F}},q.guests,+SEED,true,null,folk,tc?{touch:tc,carry:(a,bag)=>E.carry6(a,{floor:key,bag})}:{})
 G.People6.live={sim:s,batch:{models:M,loaded:Promise.resolve(),matrices:null,max:460}}}}
G.Cinema6=require(path.join(PK,'cinema6.js'));if(+FL[0]>3)run('garden6')
G.Cinema6.install();const before=JSON.stringify(G.PEOPLE_FLOOR[FL]);G.Life20.onFloor(FL)
const c=G.Life20.center6,h=G.PEOPLE_FLOOR[FL].ground,f=s.frames[FL],n={만남:0,겹침:0,벽:0,단절:0,서로:0,매장끼리:0,갇힘:0},near={},old=new Map(),held=new Map();const gates=[...G.PEOPLE_FLOOR[FL].D.items.filter(q=>q[0]==='door').map(q=>[q[1],q[2]]),...(G.Garden6?.D[+FL[0]]?.doors||[[40,62]]).map(q=>[260+q[0],18-q[1]]),...(FL==='1F'?[[297,30],[303,30]]:[])],atDoor=(x,z)=>gates.some(q=>hypot(q[0]-x,q[1]-z)<1.1)||z>30 // 자동문은 열리므로 벽으로 안 셈
let least=9,most=0,own=9;const face=require('./people_facing.cjs').tracker() // 옆걸음(영화관·마당 사람)
for(let i=0;i<+SEC*20;i++){G.Life20.advance(.05);const L=c.poses;most=max(most,L.length)
 for(const o of L){const x=260+o.x,z=18-o.y,p=old.get(o.id);if(p&&p.i===i-1&&hypot(x-p.x,z-p.z)>.16){n.단절++;if(n.단절<4)console.log('단절',i/20,o.id,o.k,hypot(x-p.x,z-p.z).toFixed(2))}old.set(o.id,{x,z,i})
  face.feed(o.id,i/20,x,z,o.yaw,'마당 '+o.k+' '+o.r.role,o.k==='walk')
  if(Math.abs(o.h-h)>1.2||o.k==='ride'){held.delete(o.id);continue}
  // 갇힘: 걸어갈 일이 있는데 30초 동안 0.55 m 안(매장 사람 검사와 같은 잣대). 전에는 안 재서, 길 한가운데서 몇 분씩 마주 서 있어도 합격이었음(8층, 12/30)
  {const q=held.get(o.id);if(o.k!=='walk'&&o.k!=='stepoff'||!q||hypot(q.x-x,q.z-z)>.55)held.set(o.id,{x,z,t:i/20});else if(i/20-q.t>30&&!q.said){q.said=1;n.갇힘++;console.log('마당 갇힘',i/20,o.id,o.k,x.toFixed(2),z.toFixed(2),'늦음',(o.r.lag||0).toFixed(0),o.r.halt?'매장 사람 앞':o.r.yield42?'양보':'','둘레',s.active.filter(a=>a.f===f&&hypot(a.rx-x,a.ry-z)<1.3).map(a=>[a.id,a.role,a.state,a.rx.toFixed(2),a.ry.toFixed(2)].join(' ')).join(' | '),'/',L.filter(b=>b!==o&&hypot(b.x-o.x,b.y-o.y)<1.3).map(b=>[b.id,b.k,(260+b.x).toFixed(2),(18-b.y).toFixed(2)].join(' ')).join(' | '))}}
  for(const b of L)if(b.id>o.id&&Math.abs(b.h-o.h)<1.2){const d=hypot(b.x-o.x,b.y-o.y);own=min(own,d);if(d<.43){n.서로++;const k="서로 "+o.id+o.k+"×"+b.id+b.k+" @"+x.toFixed(0)+","+z.toFixed(0);near[k]=(near[k]||0)+1}}
  if(o.k==='walk'&&!atDoor(x,z)&&!f.nav.free(x,z,.17)){n.벽++;if(process.env.LOG)console.log('벽',i/20,o.id,o.r.role,x.toFixed(2),z.toFixed(2),JSON.stringify(o.r.path||'').slice(0,300));near['벽 '+o.k+' '+x.toFixed(0)+','+z.toFixed(0)]=(near['벽 '+o.k+' '+x.toFixed(0)+','+z.toFixed(0)]||0)+1}
  for(const a of s.active){if(a.f!==f)continue;const d=hypot(a.rx-x,a.ry-z);if(d<1.5)n.만남++;least=min(least,d);if(d<.43){n.겹침++;if(process.env.LOG)console.log(i/20,a.id,a.state,d.toFixed(3),a.x.toFixed(2),a.y.toFixed(2),"밀림",a.evade29-(a.stamp||0),x.toFixed(2),z.toFixed(2),o.id);const k=a.role+' '+a.state+' × '+o.r.role+' '+o.k+' @'+x.toFixed(1)+','+z.toFixed(1);near[k]=(near[k]||0)+1}}}
 if(i%5===0){const A=s.active;for(let j=0;j<A.length;j++)for(let k=0;k<j;k++)if(A[j].f===f&&A[k].f===f&&hypot(A[j].x-A[k].x,A[j].y-A[k].y)<.4995){n.매장끼리++;const q='매장끼리 '+A[j].state+' × '+A[k].state+' @'+A[j].x.toFixed(1)+','+A[j].y.toFixed(1);near[q]=(near[q]||0)+1}}}
const r=s.report();console.log(FL,'매장',s.active.length,'영화관·마당(가장 많이)',most,JSON.stringify(n),'가장 가까움',least.toFixed(3),'서로 가장 가까움',own.toFixed(3),'| 매장 쪽 벽',r.wall,'스침',r.swept,'순간이동',r.jump,'갇힘',r.invalid,'가장 오래 막힘',r.peakWait.toFixed(1))
for(const [k,v] of Object.entries(near).sort((a,b)=>b[1]-a[1]).slice(0,8))console.log('   ',v,k)
console.log('    옆걸음 '+JSON.stringify(face.report(4)))
for(const q of r.stuck)console.log('     갇힘 '+JSON.stringify(q))
const same=before===JSON.stringify(G.PEOPLE_FLOOR[FL]),bad=n.겹침+n.벽+n.단절+n.서로+n.매장끼리+n.갇힘+r.wall+r.swept+r.jump+r.invalid+(same?0:1);if(!same)console.log('자리표 원본이 바뀜')
console.log(bad?'불합격':'합격',FL);process.exit(bad?1:0)
