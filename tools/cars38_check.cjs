#!/usr/bin/env node
/* 지하 주차장 시각별 차 검사(화면 없이 일꾼만 돌림): node tools/cars38_check.cjs
   - 시각을 건너뛰면 그 시각 채움과 맞나 - 20:00~20:50 흐를 때 들어오는 차 0, 차가 몰고 나가서만 줄어드나(한 번에 사라짐 0)
   - 차끼리 겹침 0, 차에 사람이 깔림 0, 오래 멈춘 차
   - 차가 기둥·붙박이(정산대·의자·충전기 등)와 겹침 0, 선 차가 제 칸 밖으로 나가거나 비뚤게 섬 0(12/28 도안팀 '지하 5층 N-05 흰 SUV') */
const fs=require('fs'),path=require('path'),zlib=require('zlib'),vm=require('vm')
const P=path.resolve(__dirname,'../lab/gpt/a26/packs'),src=fs.readFileSync(P+'/cars26.js','utf8')
const bin=n=>zlib.gunzipSync(fs.readFileSync(P+'/cars26/'+n+'.bin')),b=bin('base'),n0=b.readUInt32LE(0),head=JSON.parse(b.slice(4,4+n0)),drive=JSON.parse(bin('drive'))
const cut=(a,z)=>src.slice(src.indexOf(a),src.indexOf(z,src.indexOf(a)))
const brain=cut('function brain(){','let worker=null'),conf=cut('const KIND=','let head=null'),out=[]
const X={console,performance,setTimeout:f=>f(),Math,postMessage:m=>out.push(m),self:{}};vm.createContext(X)
vm.runInContext('const {min,max}=Math;'+conf+';this.KIND=KIND;this.SHARE=SHARE;this.hourly=hourly;('+brain.replace(/}\s*$/,';self.S=()=>S;self.go=go;self.PK=()=>PK;self.goal=goal;self.filled=filled;self.pipe=pipe;self.rooms=rooms}')+')()',X)
const types=head.cars.map(c=>{const cat=[[],[],[],[]];c.paints.forEach((p,k)=>{const h=parseInt(p[2].slice(1),16),q=[h>>16,h>>8&255,h&255],v=Math.max(...q),d=v-Math.min(...q);cat[d>24&&!(v>225&&d<34)?3:v>218?0:v<92?2:1].push(k)});return {key:c.key,size:c.size,rz:c.rz,radius:c.radius,cat}})
const send=m=>X.onmessage({data:m}),clk=(m,jump)=>send({clock:X.hourly(m),jump}),W=X.self,bad=[],say=(...a)=>console.log(...a)
let t0=Date.now();Object.assign(drive.data,{way41b:true,mom41:true}) // 게임 화면이 켜서 보내는 것과 같게(cars26.js 1067줄 언저리)
send({init:{clock:X.hourly(900),KIND:X.KIND,SHARE:X.SHARE,src:drive.src,data:drive.data,seed:11,fi:1,fill:.58,rate:330,warm:330,warmMs:1e9,sync:1,types}})
send({fi:1})
const S=W.S(),I=S._,K=()=>W.PK().KINDS
const line=()=>S.floors.map(f=>f.key+' '+W.filled(f)+'/'+W.rooms(f).length+' 목표 '+W.goal(f)).join('  ')
function box(c){const k=K()[c.kind],e=k.l/2-k.ro,s=Math.sin(c.yaw),q=Math.cos(c.yaw);return {x:c.x+s*e,z:c.z+q*e,s,c:q,l:k.l/2-.06,w:k.w/2-.06}}
function hit(a,b){const dx=b.x-a.x,dz=b.z-a.z;for(const [ux,uz]of [[a.s,a.c],[a.c,-a.s],[b.s,b.c],[b.c,-b.s]]){const r=o=>o.l*Math.abs(o.s*ux+o.c*uz)+o.w*Math.abs(o.c*ux-o.s*uz);if(Math.abs(dx*ux+dz*uz)>r(a)+r(b))return false}return true}
let nCar=0,nPed=0
let nPost=0,nBay=0,nSeen=0;const told=new Set()
function posts(tag){for(const c of I.cars){if(c.x===undefined)continue;const f=S.floors.find(f=>Math.abs(f.y-c.y)<.12);if(!f)continue;nSeen++;const b=box(c),t=c.stall
 const tell=w=>{const k=f.key+' '+w+' '+t?.id;if(told.has(k))return;told.add(k);if(bad.length<12)bad.push(tag+' '+k+' '+c.state+' '+c.x.toFixed(1)+','+c.z.toFixed(1))}
 for(const r of new Set([...f.d.cols,...f.d.fixed38||[]]))if(hit(b,{x:(r[0]+r[2])/2,z:(r[1]+r[3])/2,s:0,c:1,l:(r[3]-r[1])/2,w:(r[2]-r[0])/2})){nPost++;tell('기둥·붙박이 '+r.map(v=>v.toFixed(1)))}
 if(t?.d&&(c.state==='stored'||c.state==='away')&&!(c.v>.01)){const dx=b.x-t.x,dz=b.z-t.z,o=Math.max(Math.abs(dx*t.fx+dz*t.fz)+b.l-t.d/2,Math.abs(dx*t.fz-dz*t.fx)+b.w-t.w/2);if(Math.abs(b.s*t.fx+b.c*t.fz)<.99||o>.15){nBay++;tell('칸 밖 '+o.toFixed(2)+' m')}}}}
function look(tag){posts(tag);const L=I.cars.filter(c=>c.x!==undefined).map(c=>[c,box(c)])
 for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const [a,p]=L[i],[c,q]=L[j];if(Math.abs(a.y-c.y)>1.6||Math.abs(p.x-q.x)>6||Math.abs(p.z-q.z)>6)continue;if(hit(p,q)){nCar++;if(bad.length<12)bad.push(tag+' 차 겹침 '+a.id+a.state+' '+c.id+c.state+' '+a.x.toFixed(1)+','+a.z.toFixed(1)+' y'+a.y.toFixed(1))}}
 for(const p of I.peds)if(p.f&&!p.inside)for(const [c,q]of L){if(Math.abs(c.y-p.f.y)>1||p.pose==='in'||p.pose==='out')continue;const dx=p.x-q.x,dz=p.z-q.z,u=Math.abs(dx*q.s+dz*q.c),v=Math.abs(dx*q.c-dz*q.s);if(u<q.l-.1&&v<q.w-.1){nPed++;if(bad.length<12)bad.push(tag+' 사람이 차 안 '+p.role+p.todo[0]?.k0+' '+c.state)}}}
say('처음 15:00',line(),(Date.now()-t0)/1e3+'초')
for(const m of [540,630,900,1210,1380,1560,900]){t0=Date.now();clk(m,true);say('건너뜀',m/60|0,m%60,line(),'걸림',(Date.now()-t0)/1e3+'초');look('건너뜀 '+m);for(const f of S.floors)if(Math.abs(W.filled(f)-W.goal(f))>Math.max(6,W.rooms(f).length*.09)&&!(m>=1200&&m<1250))bad.push('채움 다름 '+m+' '+f.key+' '+W.filled(f)+' '+W.goal(f))}
// 흐름: 시계 1초 = 0.3분
function flow(a,z,every=60){clk(a,true);let ids=new Map(I.cars.map(c=>[c.id,c])),pop=0,came=0,o0=S.stats.out;for(let s=0,m=a;m<z;s+=.25,m+=.075){if(s%1===0)clk(m,false);W.go(.25);const now=new Map(I.cars.map(c=>[c.id,c]))
  for(const [id,c]of ids)if(!now.has(id)&&c.state!=='out'&&c.stall.f.fi===1)pop++
  for(const [id,c]of now)if(!ids.has(id)){if(c.state!=='in'){if(c.stall.f.fi===1)pop++}else came++}ids=now
  if(s%2===0)look('흐름 '+(m|0));if(s%every===0)say(' ',(m/60|0)+':'+String(m%60|0).padStart(2,0),line(),'나감',S.stats.out-o0,'들어옴',came,'줄',I.cars.filter(c=>c.state==='out').length,'돌아옴',I.cars.filter(c=>c.state==='return').length,'발렛',JSON.stringify(W.pipe()),'멈춤',I.cars.reduce((n,c)=>Math.max(n,c.wait||0),0).toFixed(0))}
 say('흐름',a,z,'나간 차',S.stats.out-o0,'들어온 차',came,'갑자기 생기거나 사라진 차',pop);if(pop)bad.push('갑자기 '+pop);return {came}}
// 지하 3~5층 장면 사람(moments17-B3B5 의 routes): 자리표 가운데 못 나오는 사람이 있으면 그 자리가 막힌 것
{const m=fs.readFileSync(P+'/moments17-B3B5.js','utf8'),i=m.indexOf('function routes(floor){'),L=Math.PI/2,PI=Math.PI,G={},routes=eval('('+m.slice(i,m.indexOf('\n}',i)+2)+')')
 for(const fi of [1,2,3]){send({fi});const f=S.floors[fi],q=routes(f.key),n0=I.peds.length;send({cast41:q});const got=new Set(I.peds.filter(p=>p.cast41&&p.home===f).map(p=>p.cast41.slot)),no=q.list.map(o=>o[0]).filter(k=>!got.has(k));if(no.length)bad.push(f.key+' 자리가 막혀 못 나오는 장면 사람 '+no)}
 send({fi:1})}
const r=flow(1195,1300,30);flow(1370,1420);flow(560,720)
if(nSeen<1000)bad.push('잰 차가 너무 적음 '+nSeen);say('차끼리 겹침',nCar,'차 안 사람',nPed,'기둥·붙박이',nPost,'칸 밖',nBay,'(차 '+nSeen+'번 잼)','문제',bad.length);bad.forEach(x=>say(' -',x));process.exitCode=bad.length?1:0
