#!/usr/bin/env node
/* 시설 검사용 자료 뽑기: 화면 없이 층 자료(packs/*.js)에서 방·물건·벽·문을 모아 JSON 하나로. facility_check.py 가 부름.
   쓰기: node tools/facility_dump.cjs <a26 폴더> <결과.json> */
const fs=require('fs'),vm=require('vm'),path=require('path')
const root=path.resolve(process.argv[2]||path.join(__dirname,'../lab/gpt/a26')),dest=process.argv[3]||'/tmp/facility.json'
const read=f=>{
 const local=path.join(root,'packs',f+'.js')
 return fs.readFileSync(fs.existsSync(local)?local:path.join(root,'packs',f+'.js'),'utf8')
}
const {hypot,cos,sin,abs,max,min,atan2}=Math
function data(s,at){let i=s.indexOf('{',at),d=0,q=false,j=i
 for(;j<s.length;j++){const c=s[j];if(q){if(c==='\\')j++;else if(c==='"')q=false}else if(c==='"')q=true;else if(c==='{')d++;else if(c==='}'&&!--d)break}
 return JSON.parse(s.slice(i,j+1))}
const rings=(q,out=[])=>{if(Array.isArray(q)&&Array.isArray(q[0])&&typeof q[0][0]==='number')out.push(q);else if(Array.isArray(q))for(const v of q)rings(v,out);return out}
const area=r=>abs(r.reduce((s,a,i)=>{const b=r[(i+1)%r.length];return s+a[0]*b[1]-b[0]*a[1]},0)/2)
const inside=(x,y,r)=>{let c=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const[a,b]=r[i],[d,e]=r[j];if(b>y!==e>y&&x<(d-a)*(y-b)/(e-b)+a)c=!c}return c}
const box=r=>[0,1,0,1].map((k,i)=>(i<2?min:max)(...r.map(v=>v[k])))
const N={}
// 벽 뽑기는 문 검사기 것을 그대로 씀
const lone=fs.readFileSync(path.join(__dirname,'lone_door_check.js'),'utf8'),A=lone.indexOf('function walls(o,u){'),B=lone.indexOf('let bad=0')
const {walls,doors}=new Function('rings','hypot','cos','sin','abs','max','min',lone.slice(A,B)+';return {walls,doors}')(rings,hypot,cos,sin,abs,max,min)
const WC={'9':'남자 화장실(서)','12.4':'여자 화장실(서)','64.6':'여자 화장실(동)','67.6':'남자 화장실(동)','24.5':'장애인·가족 화장실(남서)','52.3':'장애인·가족 화장실(남동)','52.2':'장애인·가족 화장실(남동)'}
const W26={};new Function('window',read('shops26'))(W26);const S26=W26.Shops26
for(const k of ['B1',...Array.from({length:17},(_,i)=>i+1+'F')]){
 const f=k==='B1'?0:parseInt(k),s=read(f?'floor-'+k:'market')
 const o=f?data(s,s.indexOf('={',s.indexOf('window.sectionFloors12['))+1):data(s,s.indexOf('{"key":"B1"'))
 if(f===16)o.deck=data(s,s.indexOf('({"walls":'))
 const u=f===1?data(s,s.indexOf('const deck={')):f?o['unit'+f]||o:o,rooms=[],items=[]
 if(f>1&&f<6)for(let i=u.items.length;i--;)if(/피팅 가림판|\(가림판에\)/.test(u.items[i][1].label||''))u.items.splice(i,1)   // 12/25에 화면에서 뺀 탈의실 앞 가림판(2~5층 27장): 사람 자료·계산대 검사에 안 보이는 벽으로 남아 있던 것(12/28)
 if(f===1)S26.apply(k,u.objs)   // 곡선 매장 배치(12/26): 화면이 쓰는 자리로
 else if(S26.data[k]&&u.items)S26.apply(k,u.items,u.queues)
 const add=(n,t,r)=>{r=rings(r).filter(q=>q.length>2);if(r.length&&area(r[0])>.6&&!/메움/.test(n))rooms.push({n,t,box:box(r[0]).map(v=>+v.toFixed(2)),a:+area(r[0]).toFixed(1),r})}
 if(f<2)for(const q of u.floor)add(q[1],'방',q[0])
 if(f){for(const q of o.zones||[])if(f>1||!u.floor.some(p=>p[1]===q[1])&&/홀/.test(q[1]))add(q[1],q[0],q[2])
  for(const q of o.cores||[]){const r=rings(q)[0];if(!r)continue;const b=box(r);if(q[0]==='wc'){if(f>1)add(WC[+b[0].toFixed(1)]||'화장실',q[0],[r])}else add('코어 '+q[1]+' '+q[0],q[0],[r])}}
 const put=(q,id,src)=>{let {x,y,w,d}=q;const r=rings(q.poly)[0],b=q.box||(r?box(r):null)
  if(b){x??=(b[0]+b[2])/2;y??=(b[1]+b[3])/2;w??=b[2]-b[0];d??=b[3]-b[1]}
  if(!Number.isFinite(x+y))return
  items.push({id,room:q.room||'',label:q.label||q.what||q.kind||'',kind:q.kind||'',x,y,w,d,h:q.h,poly:r,b:b||[x-(w||.3)/2,y-(d||.3)/2,x+(w||.3)/2,y+(d||.3)/2],basis:q.basis,src})}
 if(f<2)for(const q of u.objs)put(q,q.id,'deck')
 else{for(const [i,q] of u.items||[])put(q,i,'unit');for(const [i,q] of u.wallFire||[])put(q,i,'fire');for(const q of u.wc||[])put(q,'wc','unit')
  for(const c of ['staff14','office26','vip17'])(o[c]?.objs||[]).forEach((q,i)=>put(q,q.id??i,c));(o.deck?.furniture||[]).forEach((q,i)=>put(q,q.id??i,'deck16'))}
 const D=doors(f?o:null,u);if(f)for(const [x,z,a,w,kd] of o.doors||[])D.push({x:x-260,y:18-z,tx:cos(a),ty:sin(a),w,name:kd})
 N[k]={rooms,items,walls:walls(f?o:null,u),doors:D}
}
// 지하 2~5층: 방은 packs/B2~B5.js, 물건은 만들기 코드에서 옮겨 적은 facility_basement.json
{const seen={};const c={console};c.window=c.globalThis=c;vm.createContext(c)
 const made=JSON.parse(fs.readFileSync(path.join(__dirname,'facility_basement.json'),'utf8'))
 for(const k of ['B2','B3','B4','B5']){try{vm.runInContext(read(k),c)}catch(e){}
  const F=c.DEPT_FLOORS[k],P=([x,z])=>[x-260,18-z],rooms=[],items=[]
  for(const r of F.rooms){const R=rings(r.p).map(q=>q.map(P));rooms.push({n:r.id+' · '+r.n,t:r.c,r:R,box:box(R.flat()).map(v=>+v.toFixed(2)),a:+R.reduce((s,q)=>s+area(q),0).toFixed(1)})}
  for(const q of made[k]?.objects||[]){const [a,b,cc,d]=q.b;items.push({room:'',label:q.k,kind:q.k,x:(a+cc)/2-260,y:18-(b+d)/2,b:[a-260,18-d,cc-260,18-b],src:'base'})}
  for(const [n,p] of Object.entries(made[k]?.marks||{}))items.push({room:'',label:n,kind:n,x:p[0]-260,y:18-p[2],b:[p[0]-260.2,17.8-p[2],p[0]-259.8,18.2-p[2]],src:'mark',mark:1})
  for(const [id,L] of Object.entries(made[k]?.rooms||{}))for(const z of rooms)if(z.n.split(' · ')[0]===id)for(const n of L)items.push({room:z.n,label:n,kind:n,x:(z.box[0]+z.box[2])/2,y:(z.box[1]+z.box[3])/2,b:[z.box[0],z.box[1],z.box[0]+.1,z.box[1]+.1],src:'base',mark:1,at:z.n})
  N[k]={rooms,items,walls:[],doors:(F.doors||[]).filter(d=>!d.skip&&d.p).map(d=>({x:d.p[0]-260,y:18-d.p[1],tx:1,ty:0,w:d.w,name:d.k||''}))}}}
// 도구·기계 묶음(facility26 · facility_up · facility27)을 실제로 만들어서 자리와 삼각형 수를 받음
const px=new Proxy({},{get:(t,k)=>k==='measureText'?()=>({width:50}):()=>{},set:()=>true}),ctx={console,Math,Map,Set,performance,location:{protocol:'http:'}}
ctx.window=ctx.globalThis=ctx.self=ctx;ctx.document={createElement:()=>({getContext:()=>px,width:0,height:0})};vm.createContext(ctx)
vm.runInContext('var module,exports,define;'+fs.readFileSync(path.join(root,'B5/src/three.js'),'utf8'),ctx)
for(const f of ['facility26','facility_up','facility27'])if(fs.existsSync(path.join(root,'packs',f+'.js')))vm.runInContext(read(f),ctx)
const T=ctx.THREE;ctx.TABLE_FOOD=0
for(const k in N){const f=k[0]==='B'?+(k!=='B1')*99:parseInt(k),I=N[k].items,byId=new Map(I.filter(i=>i.src==='deck'||i.src==='unit').map(i=>[String(i.id),i]))
 N[k].tri={base:0,more:0}
 if(f<10){const s=new T.Group(),unit=f<2?{scene:s,objects:new Map(I.filter(i=>i.src==='deck').map(i=>[i.id,{v:{label:i.label,kind:i.kind,basis:[i.x,i.y,1,0]},key:'',draw(){}}]))}:{root:s,bounds:new Proxy({},{get:()=>1}),draw:[]}
  const b={level:k,C:{[f<2?'unit21':'unit'+f]:unit}};ctx.Facility26.install(b,T)
  for(const r of b.facility26?.reports||[]){N[k].tri.base+=r[8];const h=r[0]<8000&&byId.get(String(r[0]));if(h)(h.fac||=[]).push(r[1]);else I.push({id:r[0],room:'',label:r[1],kind:r[1],x:(r[2]+r[5])/2,y:(r[3]+r[6])/2,b:[r[2],r[3],r[5],r[6]],z:[r[4],r[7]],src:'fac26'})}}
 const r=ctx.FacilityUp.mount(T,k,new T.Group(),0);if(!r)continue
 const low=/^B[2-5]$/.test(k),Y=low?v=>18-v:v=>-v,X=low?260:0,own=new Set((ctx.FacilityMore?.rows[k]||[]).map(q=>q[5]+'|'+q[0]))
 for(const a of r.userData.equipment){const mine=own.has(a.name+'|'+a.ref);N[k].tri[mine?'more':'base']+=a.tri
  const y=[Y(a.min[2]),Y(a.max[2])].sort((p,q)=>p-q);I.push({id:a.ref,room:a.room,label:a.name,kind:a.ref,x:(a.min[0]+a.max[0])/2-X,y:(y[0]+y[1])/2,b:[a.min[0]-X,y[0],a.max[0]-X,y[1]],z:[a.min[1],a.max[1]],face:a.face,src:mine?'more':'up',tri:a.tri})}}
for(const k in N){for(const i of N[k].items){if(i.at){i.zone=i.at;continue}let best=1e9;i.zone='';for(const z of N[k].rooms)if(z.a<best&&z.r.some(r=>inside(i.x,i.y,r))){best=z.a;i.zone=z.n}}}
fs.writeFileSync(dest,JSON.stringify(N))
