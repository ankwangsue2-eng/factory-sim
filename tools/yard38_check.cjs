#!/usr/bin/env node
/* 옥외 주차장·큰길 차 검사(화면 없음): node tools/yard38_check.cjs
   나갈 길이 있는 칸 수, 15:00→ 20:00~20:50 → 새벽, 아침 9:00~12:00 을 흘려 겹침·멈춤·갑자기 생김을 셈 */
const fs=require('fs'),path=require('path'),zlib=require('zlib')
const P=path.resolve(__dirname,'../lab/gpt/a26/packs'),read=f=>fs.readFileSync(P+'/'+f,'utf8'),cars=read('cars26.js'),bld=read('building.js')
const b=zlib.gunzipSync(fs.readFileSync(P+'/cars26/base.bin')),n0=b.readUInt32LE(0),head=JSON.parse(b.slice(4,4+n0))
const L=new Function('window',bld.slice(bld.indexOf('// ---------- 1. 배치(자료) ----------'),bld.indexOf('const API=W.DEPT_YARD={L'))+';return L')({})
const conf=cars.slice(cars.indexOf('const KIND='),cars.indexOf('// 시각마다 세워')),carsOf={};head.cars.forEach((c,i)=>{carsOf[c.key]=i;c.cat=[c.paints.map((_,i)=>i),[],[],[]]})
const mk=cars.slice(cars.indexOf(' let q=1226;const R='),cars.indexOf(' yard?.vac26'))
const home=new Function('yard','head','carsOf','st','floor','min','max','abs','PI','day38','window',conf+mk+';return home')({L},head,carsOf,{add(){}},Math.floor,Math.min,Math.max,Math.abs,Math.PI,true,{Yard38:1,Street26:{sim:1}})
const {create,touch}=require(P+'/yard38.js'),S=require(P+'/street.js'),size=head.cars.map(c=>({l:c.size[2],w:c.size[0],a:-c.rz}))
const code=c=>Object.assign(c,{key:head.cars[c.type].key,code:head.cars[c.type].paints[c.paint][1]});home.forEach(code)
const WHY={};let street=S.create({seed:1286,hour:15,rate:1.2,maxCars:60});for(let i=0;i<300;i++)street.step(1/3)
if(process.env.WHY){const e=street.yardExit;street={...street,cars:street.cars,handoffs:street.handoffs,yardExit(q){const c=e(q);if(!c){const n=street.cars.filter(c=>(c.lane===0||c.to===0)&&Math.abs(c.x-q.ex+11)<26).map(c=>c.job+(c.speed<.2?'섬'+(c.waitReason||c.action):'감')).join(',')||'잠금';const k=Math.round(q.ex)+' '+n;WHY[k]=(WHY[k]||0)+1}return c}}}
const Y=create({L,home,size,street});let id=0,bad=0;const say=console.log,why=[],note=x=>{bad++;if(why.length<14)why.push(x)}
Y.dress=s=>{const type=carsOf.avante,q=head.cars[type],o=2.65-.45-q.size[2]/2;return code({id:'n'+(++id),type,paint:0,x:s.cx+s.hx*o,y:.17,z:s.cz+s.hz*o,yaw:Math.atan2(-s.hx,-s.hz),stall:s,nose:true})}
Y.jump(900);say('세워 둔 차',home.length,'15:00',Y.parked.size)
{let ok=0,no={};const t=Date.now();for(const c of Y.parked.values()){if(Y.goOut(c))ok++;else{const k=c.stall.who+' x'+Math.round(c.stall.x0)+(c.nose?' 앞':' 뒤');no[k]=(no[k]||0)+1}}say('나갈 길 있음',ok,'/',Y.parked.size,'한 대 계산',((Date.now()-t)/Y.parked.size).toFixed(1)+'ms','없는 곳',JSON.stringify(no))}
function look(m){const A=[...Y.parked.values()].map(c=>[c.id,Y.body(c,-.03),'선']).concat(Y.moving.map(q=>[q.id,Y.body(q,-.03),'가는'])).concat(street.cars.map(c=>[c.id,[c.x+Math.sin(c.yaw)*(c.front-c.rear)/2,c.z+Math.cos(c.yaw)*(c.front-c.rear)/2,c.yaw,c.length/2-.08,c.width/2-.16],'길']))
 for(let i=0;i<A.length;i++)for(let j=i+1;j<A.length;j++)if((A[i][2]!=='선'||A[j][2]!=='선')&&touch(A[i][1],A[j][1]))note(m.toFixed(0)+' 겹침 '+A[i][0]+A[i][2]+' '+A[j][0]+A[j][2]+' '+A[i][1].slice(0,2).map(v=>v.toFixed(1)))}
function flow(a,z,every){Y.jump(a);street.setHour(a/60);const o0=Y.stats.out,i0=Y.stats.in,s0=[...Y.moving].length;let long=0,n=0;for(let t=0,m=a;m<z;t+=1/20,m+=.3/20){Y.minute=m;const prev=new Map(Y.moving.map(q=>[q.id,[q.x,q.z,q.yaw]]));street.step(1.2/20);if(n%10===0)street.setHour(m/60);Y.tick(1.2/20)
  for(const q of Y.moving){const p=prev.get(q.id);if(p&&Math.hypot(q.x-p[0],q.z-p[1])>.4)note('튐 '+q.id+' '+Math.hypot(q.x-p[0],q.z-p[1]).toFixed(2));long=Math.max(long,q.stuck)}
  if(n%8===0)look(m);if(n++%every===0)say(' ',(m/60|0)+':'+String(m%60|0).padStart(2,0),'손님',Y.count('손님')+'/'+Y.goal('손님',m),'직원',Y.count('직원')+'/'+Y.goal('직원',m),'움직임',Y.moving.length,'나감',Y.stats.out-o0,'들어옴',Y.stats.in-i0,'큰길',street.cars.length,'멈춤',Y.moving.filter(q=>q.stuck>8).map(q=>q.id+q.why+(q.by||'')+'i'+q.i+'/'+q.from+'-'+q.man+'@'+q.x.toFixed(0)+','+q.z.toFixed(0)).join(' '))}
 say('흐름',a,z,'나감',Y.stats.out-o0,'들어옴',Y.stats.in-i0,'가장 오래 멈춤',long.toFixed(0)+'초','길 없음',Y.stats.blocked);if(long>90)note('오래 멈춤 '+long)}
flow(1195,1290,600);if(process.env.WHY){say(Object.entries(WHY).sort((a,b)=>b[1]-a[1]).slice(0,16));process.exit()}flow(1370,1410,900);flow(560,740,900)
const A=street.audit();if(A.errors.length)note(A.errors.join());say('문제',bad);why.forEach(x=>say(' -',x));process.exitCode=bad?1:0
