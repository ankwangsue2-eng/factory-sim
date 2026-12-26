#!/usr/bin/env node
// 주차장 하루(D46) 합격 검사. 부품 안의 '자리 잡기'는 믿지 않고, 차·사람의 자리만 받아 처음부터 다시 잰다.
//  node lab/people/dev/cars_check.cjs one                지하 3층 차 한 대(앞으로·뒤로), 지하 2층 발렛 한 대
//  node lab/people/dev/cars_check.cjs day [시작값 …]      지하 2~5층 하루(기본 시작값 3개, 나란히 돌림)
//  node lab/people/dev/cars_check.cjs run <시작값> [시간]  한 번만(중간 확인용)
//  node lab/people/dev/cars_check.cjs shot <시작값> <초> <낼 곳.json>  그 순간의 자리와 지난 40초 지나온 줄(tools/cars_draw.py 가 그림으로)
const fs=require('fs'),path=require('path'),{fork}=require('child_process')
const ROOT=path.join(__dirname,'..'),PK=new Function(fs.readFileSync(path.join(ROOT,'src/cars.js'),'utf8')+'\nreturn PARKING')()
const D=JSON.parse(fs.readFileSync(path.join(ROOT,'data/cars_floor.json'),'utf8'))
const {KINDS,FLOORS}=PK,BODY=.2          // 사람 몸 반지름(옆걸음 때 몸 두께의 반)
const inPoly=(p,x,z)=>{let b=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const u=p[i],v=p[j];if((u[1]>z)!==(v[1]>z)&&x<(v[0]-u[0])*(z-u[1])/(v[1]-u[1])+u[0])b=!b}return b}
function box(c){const k=KINDS[c.kind],s=Math.sin(c.yaw),q=Math.cos(c.yaw),m=k.l/2-k.ro;return {x:c.x+s*m,z:c.z+q*m,s,c:q,l:k.l/2,w:k.w/2}}
// 두 네모 사이 겹친 깊이(+면 겹침)
function sat(a,b){let m=1e9;for(const [p,q]of [[a,b],[b,a]]){const dx=q.x-p.x,dz=q.z-p.z,cs=Math.abs(p.s*q.s+p.c*q.c),sn=Math.abs(p.s*q.c-p.c*q.s)
 m=Math.min(m,p.l+q.l*cs+q.w*sn-Math.abs(dx*p.s+dz*p.c),p.w+q.l*sn+q.w*cs-Math.abs(dx*p.c-dz*p.s));if(m<=0)return m}return m}
const circle=(b,x,z)=>{const dx=x-b.x,dz=z-b.z,u=Math.max(0,Math.abs(dx*b.s+dz*b.c)-b.l),v=Math.max(0,Math.abs(dx*b.c-dz*b.s)-b.w);return Math.hypot(u,v)}
const rects=[]
FLOORS.forEach((k,i)=>{const f=D.floors[k],o=rects[i]={y:f.y,f,solid:f.solid.map(p=>({p,x0:Math.min(...p.map(a=>a[0])),x1:Math.max(...p.map(a=>a[0])),z0:Math.min(...p.map(a=>a[1])),z1:Math.max(...p.map(a=>a[1]))})),cols:f.cols,
  cross:f.cross.map(c=>{const a=c.ux?c.L/2:c.W/2,b=c.ux?c.W/2:c.L/2;return [c.x-a,c.z-b,c.x+a,c.z+b]})}
 // 차로 = 일방통행 가운데 줄에서 양쪽 2.7 m, 거기서 보행로와 횡단보도를 뺀 곳
 o.lane=(x,z)=>f.lines.some(l=>{const a=(x-l.x)*l.ux+(z-l.z)*l.uz,b=Math.abs((x-l.x)*l.uz-(z-l.z)*l.ux);return b<2.7&&a>-2.7&&a<l.L+2.7})&&!f.bands.some(b=>x>=b[0]-.01&&x<=b[2]+.01&&z>=b[1]-.01&&z<=b[3]+.01)&&!o.cross.some(b=>x>=b[0]-.01&&x<=b[2]+.01&&z>=b[1]-.01&&z<=b[3]+.01)&&!f.stalls.some(s=>Math.abs((x-s.x)*s.fx+(z-s.z)*s.fz)<s.d/2&&Math.abs((x-s.x)*s.sx+(z-s.z)*s.sz)<s.w/2)
 o.flow=(x,z,yaw)=>{let ok=false,any=false,worst=0;for(const l of f.lines){const a=(x-l.x)*l.ux+(z-l.z)*l.uz,b=Math.abs((x-l.x)*l.uz-(z-l.z)*l.ux);if(b>2.7||a<-7||a>l.L+1)continue;any=true;const d=Math.sin(yaw)*l.ux+Math.cos(yaw)*l.uz;if(d>-.2)ok=true}return any&&!ok}})
function check(S,seconds,opt={}){
 const DT=.25,R={겹침_차끼리:0,겹침_기둥벽:0,겹침_차사람:0,겹침_사람끼리:0,역주행:0,엉킴60초:0,순간이동:0,횡단보도밖차로m:0,횡단보도안멈춤:0,미끄러짐:0,과속:0,앞차2m안:0}
 const M={가장긴멈춤:0,가장가까운앞차:99,가장작은회전반지름:99,뒤로간거리최대:0,사람가장가까이:99,차가장가까이:99,걸은거리m:0,달린거리m:0},note={}
 const say=(k,t)=>{R[k]++;(note[k]??=[]).length<5&&note[k].push(t)}
 const prev=new Map(),pp=new Map(),still=new Map(),back=new Map(),pairs=new Set()
 let inN=0,outN=0
 for(let t=0;t<seconds;t+=DT){
  S.step(DT)
  const cars=S._.cars,at=S.time,live=new Set(),moving=[],grid=new Map()
  for(const c of cars){live.add(c.id);const b=c.bx&&c.bs===c.x+c.z+c.yaw?c.bx:(c.bs=c.x+c.z+c.yaw,c.bx=box(c));b.car=c;b.y=c.y
   const g=Math.floor(b.x/8)*4096+Math.floor(b.z/8);(grid.get(g)||grid.set(g,[]).get(g)).push(b)
   const q=prev.get(c.id)
   if(!q){inN++;if(Math.hypot(c.x-240.5,c.z+85.9)>1.5)say('순간이동',`차 ${c.id} 갑자기 나타남`)}
   else{
    const d=Math.hypot(c.x-q.x,c.z-q.z),k=KINDS[c.kind]
    M.달린거리m+=d
    if(d>2.78*DT+.03)say('순간이동',`차 ${c.id} ${d.toFixed(2)} m`)
    if(Math.abs(PK.wrap(c.yaw-q.yaw))>.75*DT*2.9)say('순간이동',`차 ${c.id} 갑자기 돎`)
    const onRamp=Math.abs(c.y-rects[FLOORS.indexOf(c.stall.f.key)].y)>.4&&!rects.some(r=>Math.abs(r.y-c.y)<.02)
    if(d/DT>(onRamp?8.3:10.3)/3.6)say('과속',`차 ${c.id} ${(d/DT*3.6).toFixed(1)} km/h`)
    if(d>.03){moving.push(b)
     // 뒤축은 앞머리 방향으로만 움직여야 한다(0.25초 사이 돈 각의 반까지)
     const dir=Math.atan2(c.x-q.x,c.z-q.z),h=q.yaw+PK.wrap(c.yaw-q.yaw)/2,e=Math.min(Math.abs(PK.wrap(dir-h)),Math.abs(PK.wrap(dir-h+Math.PI)))
     if(d>.08&&q.gear===c.gear&&e>.045)say('미끄러짐',`차 ${c.id} ${(e*57.3).toFixed(1)}도`)
     const fwd=Math.abs(PK.wrap(dir-h))<1.5
     if(Math.abs(c.k)>.05){const rad=Math.hypot(1/Math.abs(c.k)+k.tw/2,k.wb);if(rad<M.가장작은회전반지름)M.가장작은회전반지름=rad}
     const fl=rects.findIndex(r=>Math.abs(r.y-c.y)<.03)
     if(fwd){back.set(c.id,0);if(fl>=0&&rects[fl].flow(c.x,c.z,c.yaw)&&!(c.state!=='out'&&c.path.len-c.s<9)&&!(c.state!=='in'&&c.s<9))say('역주행',`차 ${c.id} (${c.x.toFixed(1)},${c.z.toFixed(1)}) ${c.stall.f.key}${c.stall.id}`)}
     else{const v=(back.get(c.id)||0)+d;back.set(c.id,v);if(v>M.뒤로간거리최대)M.뒤로간거리최대=v}
    }
   }
   const s=c.state==='in'||c.state==='out'||c.state==='move'
   if(s&&q&&Math.hypot(c.x-q.x,c.z-q.z)<.012){const w=(still.get(c.id)||0)+DT;still.set(c.id,w);if(w>M.가장긴멈춤)M.가장긴멈춤=w;if(w>60&&w-DT<=60)say('엉킴60초',`차 ${c.id} ${Math.round(at)}초 (${c.x.toFixed(0)},${c.z.toFixed(0)}) ${c.stall.f.key} ${c.state} ${c.why||''}`)}else still.set(c.id,0)
   prev.set(c.id,{x:c.x,z:c.z,yaw:c.yaw,gear:c.gear})
  }
  for(const [id,q]of prev)if(!live.has(id)){outN++;if(Math.hypot(q.x-247.95,q.z-73)>1.8)say('순간이동',`차 ${id} 갑자기 사라짐 (${q.x.toFixed(1)},${q.z.toFixed(1)})`);prev.delete(id);still.delete(id);back.delete(id)}
  // 차끼리, 차와 기둥·벽
  for(const a of moving){
   const gx=Math.floor(a.x/8),gz=Math.floor(a.z/8)
   for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const b of grid.get((gx+i)*4096+gz+j)||[]){if(a===b||Math.abs(a.y-b.y)>1.9)continue
    const m=sat(a,b);if(m>.004){const key=a.car.id<b.car.id?a.car.id+'-'+b.car.id:b.car.id+'-'+a.car.id;if(!pairs.has(key)){pairs.add(key);say('겹침_차끼리',`${key} ${Math.round(at)}초 ${m.toFixed(2)} m (${a.x.toFixed(1)},${a.z.toFixed(1)}) ${a.car.state}/${b.car.state}`)}}
    if(-m<M.차가장가까이)M.차가장가까이=Math.max(0,-m)
    // 같은 줄 앞차와 틈(둘 다 앞으로 가는 중)
    const ca=a.car,cb=b.car;if((cb.state==='in'||cb.state==='out'||cb.state==='move')&&ca.gear>0&&cb.gear>0&&a.s*b.s+a.c*b.c>.94){const dx=b.x-a.x,dz=b.z-a.z,u=dx*a.s+dz*a.c,v=Math.abs(dx*a.c-dz*a.s);if(u>0&&v<a.w+b.w-.2){const g=u-a.l-b.l;if(g<M.가장가까운앞차)M.가장가까운앞차=g;if(g<1.95)say('앞차2m안',`${ca.id}→${cb.id} ${g.toFixed(2)} m (${a.x.toFixed(0)},${a.z.toFixed(0)}) ${ca.state}/${cb.state}`)}}}
   const fl=rects.findIndex(r=>Math.abs(r.y-a.y)<.03);if(fl<0)continue
   const r=rects[fl],pts=[];for(const u of [-1,-.5,0,.5,1])for(const v of [-1,0,1])if(u===1||u===-1||v)pts.push([a.x+a.s*a.l*u+a.c*a.w*v,a.z+a.c*a.l*u-a.s*a.w*v])
   for(const o of r.solid){if(a.x+3.6<o.x0||a.x-3.6>o.x1||a.z+3.6<o.z0||a.z-3.6>o.z1)continue
    if(pts.some(q=>inPoly(o.p,q[0],q[1]))||o.p.some(q=>circle(a,q[0],q[1])<=0)){say('겹침_기둥벽',`차 ${a.car.id} (${a.x.toFixed(1)},${a.z.toFixed(1)}) ${FLOORS[fl]}`);break}}
   for(const o of r.cols)if(sat(a,{x:(o[0]+o[2])/2,z:(o[1]+o[3])/2,s:0,c:1,l:(o[3]-o[1])/2,w:(o[2]-o[0])/2})>.004)say('겹침_기둥벽',`차 ${a.car.id} 기둥 (${o[0]},${o[1]}) ${FLOORS[fl]}`)
  }
  // 사람
  for(let fi=0;fi<4;fi++){const ps=S._.F[fi].peds,r=rects[fi]
   for(let i=0;i<ps.length;i++){const p=ps[i],q=pp.get(p.id)
    if(q&&q.t>at-DT*1.5){const d=Math.hypot(p.x-q.x,p.z-q.z);if(d>1.9*DT+.02)say('순간이동',`사람 ${p.id} ${d.toFixed(2)} m`)
     M.걸은거리m+=d;if(d>.01&&!p.inside&&r.lane(p.x,p.z)){R.횡단보도밖차로m+=d;(note.횡단보도밖차로m??=[]).length<5&&note.횡단보도밖차로m.push(`${FLOORS[fi]} (${p.x.toFixed(1)},${p.z.toFixed(1)})`)}}
    else if(!p.inside){const ev=r.f.doors.some(o=>o.ev&&Math.hypot(o.x-p.x,o.z-p.z)<1.4);if(!ev)say('순간이동',`사람 ${p.id} 갑자기 나타남 (${p.x.toFixed(1)},${p.z.toFixed(1)})`)}
    pp.set(p.id,{x:p.x,z:p.z,t:at})
    const gx=Math.floor(p.x/8),gz=Math.floor(p.z/8)
    for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(const c of grid.get((gx+a)*4096+gz+b)||[]){if(Math.abs(c.y-r.y)>1.5||p.inside&&c.car===p.car)continue
     const g=circle(c,p.x,p.z);if(g<M.사람가장가까이)M.사람가장가까이=g;if(g<BODY)say('겹침_차사람',`사람 ${p.id} 차 ${c.car.id} ${g.toFixed(2)} (${p.x.toFixed(1)},${p.z.toFixed(1)}) ${FLOORS[fi]} ${p.todo[0]?.k0}/${c.car.state}`)}
    for(let j=i+1;j<ps.length;j++){const o=ps[j];if(!p.inside&&!o.inside&&Math.abs(o.x-p.x)<.4&&Math.hypot(o.x-p.x,o.z-p.z)<.4){const key='p'+p.id+'-'+o.id;if(!pairs.has(key)){pairs.add(key);say('겹침_사람끼리',`${p.id}-${o.id} (${p.x.toFixed(1)},${p.z.toFixed(1)}) ${p.todo[0]?.k0}/${o.todo[0]?.k0}`)}}}
   }
   // 사람이 있는 횡단보도에 차가 들어갔나
   for(const p of ps){const w=r.cross.findIndex(b=>p.x>b[0]+.05&&p.x<b[2]-.05&&p.z>b[1]+.05&&p.z<b[3]-.05);if(w<0)continue
    const b=r.cross[w],o={x:(b[0]+b[2])/2,z:(b[1]+b[3])/2,s:0,c:1,l:(b[3]-b[1])/2-.02,w:(b[2]-b[0])/2-.02}
    for(const c of moving)if(Math.abs(c.y-r.y)<.05&&sat(c,o)>0){const key='w'+c.car.id+'/'+p.id;if(!pairs.has(key)){pairs.add(key);say('횡단보도안멈춤',`차 ${c.car.id} 사람 ${p.id} (${b[0]},${b[1]}) ${FLOORS[fi]}`)}}}
  }
  if(opt.done&&opt.done(S))break
 }
 const stay=S._.cars.length
 return {R,M,note,들어온차:inN,나간차:outN,남은차:stay,차수맞음:inN===outN+stay,S}
}
const F2=v=>typeof v==='number'?+v.toFixed(2):v
function print(r,name){
 console.log(`\n■ ${name}`);console.log(Object.entries(r.R).map(([k,v])=>`${k} ${F2(v)}`).join(' · '))
 console.log(`들어온 차 ${r.들어온차} = 나간 차 ${r.나간차} + 서 있는 차 ${r.남은차} → ${r.차수맞음?'맞음':'틀림'}`)
 console.log(Object.entries(r.M).map(([k,v])=>`${k} ${F2(v)}`).join(' · '))
 for(const k in r.note)console.log('  !',k,r.note[k].join(' | '))
}
const pass=r=>['겹침_차끼리','겹침_기둥벽','겹침_차사람','역주행','엉킴60초','순간이동','횡단보도밖차로m'].every(k=>r.R[k]<1e-6)&&r.차수맞음
module.exports={check,PK,D,KINDS,FLOORS,rects,print,pass}
if(require.main===module){
 const [,,cmd='day',...rest]=process.argv,T0=Date.now()
 if(cmd==='one'){
  let ok=true
  for(const mode of [0,1])for(const kind of [0,1,2,3]){
   const S=PK.create(D,{seed:7+kind,plan:[{t:1,floor:'B3',kind,mode,n:1+kind,stay:120}]});let seen=0
   const r=check(S,2400,{done:s=>{if(s._.cars.length)seen=1;return seen&&!s._.cars.length}});print(r,`지하 3층 한 대 · ${KINDS[kind].n} · ${mode?'뒤로 주차':'앞으로 주차'} · ${Math.round(S.time)}초`);ok&&=pass(r)&&r.나간차===1}
  for(const kind of [0,1,2,3]){
   const S=PK.create(D,{seed:17+kind,plan:[{t:40,floor:'B2',kind,n:1+kind,stay:300}]});let seen=0
   const r=check(S,3600,{done:s=>{if(s._.cars.length)seen=1;return seen&&!s._.cars.length}});print(r,`지하 2층 발렛 한 대 · ${KINDS[kind].n} · ${Math.round(S.time)}초 · 열쇠 받음 ${S.log['열쇠 받음']||0} 돌려줌 ${S.log['열쇠 돌려줌']||0}`);ok&&=pass(r)&&r.나간차===1&&S.log['열쇠 돌려줌']===1}
  console.log(ok?'\n합격':'\n불합격');process.exitCode=ok?0:1
 }else if(cmd==='shot'){
  const S=PK.create(D,{seed:+rest[0]||1226}),T=+rest[1]||14400,trail={},walk={};S.step(T-40)
  for(let t=0;t<40;t+=.5){S.step(.5);for(const c of S._.cars)if(['in','out','move'].includes(c.state)){const b=box(c);(trail[c.id]??=[]).push([+b.x.toFixed(2),+b.z.toFixed(2),+c.y.toFixed(2)])}
   for(const f of S._.F)for(const p of f.peds)(walk[p.id]??=[]).push([+p.x.toFixed(2),+p.z.toFixed(2),f.key])}
  fs.writeFileSync(rest[2],JSON.stringify({time:S.time,cars:S.cars(),people:S.people(),trail,walk}));console.log('차',S.cars().length,'사람',S.people().length)
 }else if(cmd==='run'||cmd==='child'){
  const seed=+rest[0]||1,h=+rest[1]||13.2,stay=+rest[2]||1,S=PK.create(D,{seed,stay})
  const r=check(S,h*3600,{done:s=>s.time>8.7*3600&&!s._.cars.length&&!s.street})
  const o={seed,R:r.R,M:r.M,note:r.note,들어온차:r.들어온차,나간차:r.나간차,남은차:r.남은차,차수맞음:r.차수맞음,pass:pass(r),floors:S.stats.floors,peds:S.stats.peds,turned:S.stats.turned,time:S.time,sec:(Date.now()-T0)/1000}
  if(cmd==='child')process.send(o);else{print(r,`시작값 ${seed} · ${(S.time/3600).toFixed(2)}시간 · 계산 ${o.sec.toFixed(0)}초`);console.log(JSON.stringify(o.floors),'사람',o.peds,'돌려보냄',o.turned)}
 }else{
  const seeds=rest.length?rest.map(Number):[1226,7,2027]
  Promise.all(seeds.map(s=>new Promise(ok=>{const c=fork(__filename,['child',s]);c.on('message',ok)}))).then(all=>{
   for(const o of all){print(o,`시작값 ${o.seed} · 하루 ${(o.time/3600).toFixed(2)}시간 · 계산 ${o.sec.toFixed(0)}초 · ${o.pass?'합격':'불합격'}`);console.log('층마다(들어옴/나감/가장 많이 선 대수)',Object.entries(o.floors).map(([k,v])=>`${k} ${v.in}/${v.out}/${v.peak}`).join(' · '),'· 사람',o.peds,'· 자리 없어 안 들어온 차',o.turned)}
   const ok=all.every(o=>o.pass);console.log(ok?'\n모두 합격':'\n불합격');process.exitCode=ok?0:1
  })
 }
}
