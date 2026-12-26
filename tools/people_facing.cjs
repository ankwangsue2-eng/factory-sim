#!/usr/bin/env node
/* 옆걸음 검사: 몸(골반)이 보는 쪽과 실제로 움직인 쪽의 어긋남을 매 화면 잼.
   걷는 빠르기 0.25 m/s 넘는데 어긋남 25도 넘는 시간이 0.3초를 넘으면 한 건.
   매장 층은 tools/people_floor.cjs 가 이 부품을 불러 같이 재고, 바깥 거리는 여기서 바로 돌림: node tools/people_facing.cjs 밖 [초=300] */
const {hypot,atan2,sin,cos,PI,abs}=Math
function tracker({win=.15,speed=.25,limit=25,hold=.3}={}){
 const M=new Map(),kinds={},worst=[];let backs=0
 function feed(id,t,x,z,yaw,kind,on=true){
  let o=M.get(id);const last=o?.q.at(-1)
  if(!on||!o||t-last[0]>.2||hypot(x-last[1],z-last[2])>.6){M.set(id,o={q:[[t,x,z,yaw]],bad:0,max:0});return}
  o.q.push([t,x,z,yaw]);while(o.q.length>2&&t-o.q[1][0]>=win-1e-6)o.q.shift()
  const a=o.q[0],m=o.q[o.q.length>>1],dt=t-a[0],v=hypot(x-a[1],z-a[2])/dt,K=kinds[kind]||(kinds[kind]={걸은초:0,어긋난초:0,건:0,가장길게:0})
  const step=t-last[0];if(dt<win*.6||v<=speed){o.bad=0;o.hit=null;return}
  K.걸은초+=step
  const d=atan2(x-a[1],z-a[2])-m[3],e=abs(atan2(sin(d),cos(d)))*180/PI
  if(kind.startsWith('카트')&&e>150){backs+=step;o.bad=0;o.hit=null;return} // 카트를 당기며 똑바로 물러나는 걸음: 옆걸음이 아니라 따로 셈
  if(e<=limit||kind==='카트 뒤로 빼기'){o.bad=0;o.hit=null;return}
  K.어긋난초+=step;o.bad+=step
  if(o.bad>hold){if(!o.hit){K.건++;worst.push(o.hit={id,kind,t:+(t-o.bad).toFixed(2),x:+x.toFixed(2),z:+z.toFixed(2),deg:0,sec:0})}
   o.hit.sec=+o.bad.toFixed(2);o.hit.deg=Math.max(o.hit.deg,Math.round(e));K.가장길게=Math.max(K.가장길게,o.hit.sec)}
 }
 const report=(n=6)=>({건:worst.length,...(backs?{카트물러난초:+backs.toFixed(0)}:{}),걸은분:+(Object.values(kinds).reduce((s,k)=>s+k.걸은초,0)/60).toFixed(1),종류:Object.fromEntries(Object.entries(kinds).filter(k=>k[1].건).sort((a,b)=>b[1].건-a[1].건).map(([k,v])=>[k,{건:v.건,어긋난비율:+(100*v.어긋난초/v.걸은초).toFixed(1)+'%',가장길게:v.가장길게}])),심한순간:worst.sort((a,b)=>b.sec*b.deg-a.sec*a.deg).slice(0,n)})
 return {feed,report,get n(){return worst.length}}
}
// 무엇을 하며 걷나: 따로 셈
const back6=a=>Math.cos(Math.atan2(a.x-a.px,a.y-a.py)-a.a)<-.8
const kindOf=a=>a.cart7?(back6(a)?'카트 뒤로 빼기':'카트 밀기'+(a.cart7.how6&&a.cart7.how6!=='앞으로'?' '+a.cart7.how6:'')):a.fam6||a.kid6?'가족':a.party29?'일행 '+(a.party29.across?'나란히':'한 줄'):a.ride6?'승강기·에스컬':a.exitChair>=0?'의자에서 나오기':a.chair>=0?'의자로 가기':a.door7?'직원 문':a.evade29>(a.stamp||0)?'비켜 서기':a.yielding>0?'비켜 서기':a.via?'돌아가기':a.tray?'쟁반':(a.role==='guest'?'손님 ':'직원 ')+a.state
module.exports={tracker,kindOf}
if(require.main===module){
 const fs=require('fs'),path=require('path'),R=path.resolve(__dirname,'..'),PK=path.join(R,'lab/gpt/a26/packs'),SRC=path.join(R,'lab/people/src'),G=globalThis,sec=+(process.argv[3]||300)
 G.window=G;G.innerHeight=844;G.dirty=false;const T=G.THREE=require(path.join(R,'lab/gpt/a26/B5/src/three.js')),run=f=>new Function('window','globalThis','module',fs.readFileSync(f,'utf8')+'\n;')(G,G,undefined)
 const js=['body','attention','rig','shader','render'].map(n=>fs.readFileSync(path.join(SRC,n+'.js'),'utf8').replace(/if\(typeof module!=='undefined'\)module\.exports=.*$/m,'')).join('\n')
 const E=new Function(js+'\nreturn {dress,rng32,updateMotion}')()
 G.People6Kit={...E,setup(){},staffBatch:()=>({mesh:new T.Group(),loaded:Promise.resolve(),update:()=>({calls:0,triangles:0})})}
 run(path.join(PK,'street.js'));const src=fs.readFileSync(path.join(PK,'streetFoot.js'),'utf8');new Function('window','THREE',src)(G,T)
 G.fetch=async()=>({ok:true,body:new Response(require('zlib').gzipSync(JSON.stringify({models:{guest_01:{},guest_02:{}}}))).body})
 ;(async()=>{const S=G.ANSStreet.create({seed:1286,hour:18,rate:1.2,maxCars:60});const F=G.StreetFoot.mount(new T.Group(),S,await G.StreetFoot.load()),fr=new T.Frustum();fr.intersectsSphere=()=>true;const k=tracker()
  for(let i=0;i<sec*30;i++){S.step(1/30);F.update(1/30,fr,40,{x:300,z:60},0);for(const p of F.living){const a=p.actor;if(a.rx!=null)k.feed(p.id,S.time,a.rx,a.ry,a.ra,'밖 '+p.kind)}}
  const r=k.report(8);console.log('밖 옆걸음',JSON.stringify(r,null,1));process.exit(r.건?1:0)})()
}
