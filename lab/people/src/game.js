// 게임(a26)에 끼우는 곳. ?people=1 일 때만 이 묶음을 받는다(&n=손님 수, 기본 320).
// packs/people.js 의 빈 Life20 자리에 들어가고, 주차장 차가 쓰는 adapter·garage 는 그대로 둔다.
;(function(G,T){
 // 주차장처럼 움직임을 밖에서 계산하는 곳이 몸 그림만 빌려 쓰는 문(packs/cars26.js)
 G.People6Kit={rows31,nav38:buildNav,dress,actor46,updateMotion,shift6,staffBatch,personBatch,createProps6,carry6,rng32,reachKit,setup(linear,ground){LINEAR6=linear;GROUND6=ground}}
 const life=G.Life20,flags=new URLSearchParams(location.search)
 if(!life||life.engine6||flags.get('people')!=='1')return
 const rooms=new Map(),CAP=CAP6
 let live=null,off=false,food=null
 function fail(e){off=true;clear();console.warn('[사람] 껐습니다:',e&&e.stack||e)}// 사람만 꺼지고 백화점은 그대로
 // 게임의 진짜 승강기 칸: 이 층에서 문이 얼마나 열렸나 · 부르기
 function cars(key){
  if(G.Day33?.lift35)return G.Day33.lift35.adapter(key)
  const all=G.lifts18?.survey?.(key),at=all?all.heights[all.index]:0
  const car=id=>G.B5?.lifts18?.cars?.[id]
  return {open:id=>car(id)?.bays?.[at]?.open||0,call:id=>{const c=car(id);if(c?.call&&!(c.bays?.[at]?.open>0))c.call(at)}}
 }
 // 층을 떠나면 사람 것을 모두 버림(사람 없는 층·거리로 나갈 때도)
 function clear(){live=food=null;for(const [k,old] of rooms){rooms.delete(k);try{globalThis.Audit37?.park(k,old)}finally{try{old.dispose()}catch(e){console.warn('[사람] 치우기',e)}}}}
 // 가족 일곱(&family=1): 가족 몸을 보통 몸 뒤에 한 번만 이어 붙임(앞 자료 길이를 3바이트 단위로 맞춰 자리 번호를 옮김)
 function family(){
  const D=G.STAFF6_DATA,F=G.STAFF6_FAMILY;if(flags.get('family')==='0'||!D||!(F||D.family))return false;if(D.family)return true
  const cut=D.bin.endsWith('==')?2:D.bin.endsWith('=')?1:0,at=D.bin.length/4*3
  if(cut)D.bin=D.bin.slice(0,-4)+btoa(atob(D.bin.slice(-4))+'\0'.repeat(cut))
  D.bin+=F.bin;for(const k in F.models){for(const l of F.models[k].lods)for(const b in l.b)l.b[b][0]+=at;D.models[k]=F.models[k]}
  D.family=true;G.STAFF6_FAMILY=null;return true
 }
 const eats=q=>!!q?.F.counters.some(c=>c.food&&!c.takeout)
 const late41=key=>/^(8|9|10)F$/.test(key)&&flags.get('touch')!=='0'
 function open(key){
  const plan=G.PEOPLE_FLOOR?.[key];if(!plan)return null
  // 자리표는 베껴서 씀: 엔진이 자리마다 임자(owner)를 적어 두어, 원본에 적으면 층을 떠나도 앞 층 사람 전부가 붙잡혀 있고 다시 왔을 때 그 자리가 찬 것으로 보임
  const q=structuredClone(plan);G.Audit36?.entry(key,q);G.Life27?.crowd(key,q)
  let e=null
  const staff=q.F.counters.reduce((n,c)=>n+1+ +!!c.chef+ +!!c.server+ +!!c.home2,0)+q.F.desks.length+(q.F.hosts?.length||0)+(q.F.patrol?.length||0)
  const kin=!q.F.closed36&&!q.F.upper?.staffOnly&&key!=='B2'&&family()
  const want=Math.round(Number(flags.get('n'))||q.guests||320),guests=q.F.closed36?0:Math.max(1,Math.min(CAP-staff-(kin?6:0),want))
  const M=G.STAFF6_DATA?.models||{},sex=Object.keys(M).filter(k=>M[k].sex&&!M[k].kid),folk=sex.length?sex.map(k=>[k,M[k].sex]):[['brand','F'],['desk','F'],['office','M']]
  G.Upper26?.select(q.F.upper)
  e=createEngine(T,{[key]:q.D},{...q.P,floors:{[key]:q.F}},guests,{family:kin,seed:Number(flags.get('seed'))||undefined/* 시험용: 다른 시작값으로 열기 */,kids:flags.get('kids')==='1',cap:CAP,ground:q.ground,linear:key!=='B1'&&key!=='B2',floorName:key,touchData:flags.get('touch')==='0'?null:late41(key)?{floor:key,ground:q.ground,spots:[],late41:true}:G.PEOPLE_TOUCH?.[key]||null,props:G.PROPS6_DATA?createProps6(T,G.PROPS6_DATA):null,foods:(key==='B1'||eats(q))&&G.FOODS6_DATA&&flags.get('food')!=='0'?createFoods6(T,G.FOODS6_DATA,{linear:key!=='B1'}):null,lift:cars(key),bodies:folk.map(v=>v[1]),makeBatch:G.PEOPLE_BATCH||(G.STAFF6_DATA&&flags.get('body')!=='old'?(T,cap)=>G.Shared37.lease(T,{near:nearBody,max:cap,retail:!!q.F.retail,budget:G.ANS_HIGH35?Infinity:15e4,tex:512,pick:a=>a.role==='guest'?folk[a.face6]?.[0]:crew(a)},key,staffBatch):personBatch)})
  if(!G.Identity36?.current){
   const W=G.ANS_WARDROBE
   if(G.ANS_HIGH35)W?.bind(e,key)
   else if(W?.plan)e.loaded=Promise.all([e.loaded,e.api.ready.then(()=>{
    if(!e.sim)return
    const roster=e.sim.roster,plans=W.plan(roster.map(a=>W.actor(a,key)))
    // 기본 화면도 옷장의 고유 인물에 배정된 상·하의 색을 쓴다. 제복·가족은 보존.
    for(let i=0;i<roster.length;i++){
     const a=roster[i],p=plans[i]
     if(a.role!=='guest'||a.fam6||p.직원||p.아이||p.아기)continue
     const top=(p.상태!=='팔걸이'&&p.겉옷)||p.윗옷
     if(!Number.isInteger(top?.색)||!Number.isInteger(p.아래?.색))continue
     const rgb=c=>[c>>16&255,c>>8&255,c&255].map(v=>(v/255)**2.2)
     a.ink38=[...rgb(top.색),...rgb(p.아래.색)]
    }
   })])
  }
  G.Outfit35?.install(e,key)
  if(G.Identity36?.current)G.ANS_Crowd34?.bind(e)
  /* identity36 */ if(G.Identity36?.current)e.control.budget=Infinity
  e.key=key;Promise.all([e.api.ready,e.loaded]).then(()=>{e.on=true},fail)
  rooms.set(key,e);return e
 }
 // 가까이서 볼 때 그 사람의 큰 몸만 받음. 몸 부품은 쓰고 나서 자료를 지우고 묶음은 한 번만 실행되므로, 층을 옮겨 다시 쓸 것을 여기 남겨 둠
 const big=new Map()
 async function nearBody(id){
  const S=G.STAFF6_NEAR||(G.STAFF6_NEAR={});if(!big.has(id)){await Loader18.load('people-near-'+id);S[id]??=G.Day33?.near34?.[id];if(!S[id])throw Error('빈 자료 '+id);big.set(id,S[id])}
  S[id]=big.get(id)
 }
 // 직원 몸은 하는 일로 고름: 조리 · 홀 · 계산/안내. 옆자리 직원끼리는 다른 얼굴이 되게 차례로 돌림
 function crew(a){
  const has=G.STAFF6_DATA?.models||{},L=(a.role==='employee'?['office','desk','brand','tech']:a.assistant?['brand','desk','office']:a.role==='chef'?['cook']:a.station?.patrol?['brand','desk','office']/* 옷 매장을 도는 안내 직원 */:a.role==='server'||a.role==='cash'&&a.station?.food?['cinema']:a.role==='cash'&&/마당|델리|오늘찬|밀결|보드레|CRÉMOLLE|물비늘|HARUBON/.test(a.station?.title||'')?['cinema','cook']/* 먹을 것을 파는 곳은 앞치마 */:a.role==='beauty'?['brand','desk']:a.role==='patrol'?[a.kind6==='보안'?'security':['배송','시설','입고'].includes(a.kind6)?'tech':'clean']:a.role==='host'?(a.kind6==='serve'?['cook','cinema']:a.kind6==='taste'?['cinema','cook']:['brand','desk']):a.f?.key==='B1'?['desk','brand','cinema','office']:['desk','brand','office']).filter(k=>has[k])
  return a.uniform38&&has[a.uniform38]?a.uniform38:L.length?L[a.id%L.length]:null
 }
 life.engine6=true
 // 앉아서 먹는 위층(7층·11층·14층·16층)만 음식 자료를 그때 받음(지하 1층은 층 묶음에 들어 있음)
 life.onFloor=key=>{clear();if(off||!key)return;const go=()=>{try{live=open(key)}catch(e){fail(e)}}
  if(key==='B1'||G.FOODS6_DATA||flags.get('food')==='0'||!eats(G.PEOPLE_FLOOR?.[key]))return go()
  const t=food=Loader18.load('people-food').catch(e=>console.warn('[사람] 음식 자료',e)).then(()=>{if(food===t){food=null;go()}})}
 // 층 그림에 구워진 의자를 떼어 움직이게 함(chairs9.js). 푸드홀 의자는 foodhall.js 가 이미 따로 그림
 function chairs9(){const e=live;e.chair9=0;if(flags.get('chair9')==='0'||!e.sim?.seats9)return;const at=e.key==='B1'?G.Unit21?.scene:G.B5.C?.scene;if(!at){e.chair9=undefined;return}let root=at;while(root.parent)root=root.parent
  const V=e.chair9=chairView9(T,root,e.sim.frames[e.key],e.sim.seats9,{ground:G.PEOPLE_FLOOR[e.key].ground,scene:e.scene,redraw:()=>(G.B5?.inner46||G.B5?.resize)?.(),skip:e.hall?.chairs});if(V){const out=e.dispose;e.dispose=()=>{try{V.dispose()}catch(x){console.warn('[사람] 의자 되돌리기',x)}out()}}}
 life.advance=dt=>{if(G.Audit38?.advance(dt,live))return;if(!live?.on||!(dt>0))return;try{if(live.chair9===undefined&&G.B5?.level===live.key&&G.B5.resize)chairs9();G.Audit36?.clock(dt);live.dt36=(live.dt36||0)+dt;if(!live.wired&&G.B5?.level===live.key&&G.B5.resize){const upper=late41(live.key)||G.PEOPLE_FLOOR[live.key].F.retail,shop=upper&&G.B5.C?.['unit'+parseInt(live.key)]
    const u=upper?(shop?.root&&{scene:shop.root,upper:shop}):live.key==='B1'?G.Unit21:G.B5.C?.unit21;if(u?.scene){live.wired=true;live.shelves(u,()=>(G.B5?.inner46||G.B5?.resize)?.());if(live.hall){const M=G.Moved26||(G.Moved26={ids:new Set(),rev:0}),ids=G.FOODS6_DATA.items.chair.ids,out=live.dispose;for(const i of ids)M.ids.add(i);M.rev++;G.B5.resize();live.dispose=()=>{for(const i of ids)M.ids.delete(i);M.rev++;out()}}}}const L47=G.Lag47;const F48=G.Flow48;if(F48){if(dt>.12)F48.quick=0;else F48.quick++}const part48=F48?.on?F48.sim(live,dt):'all';if(part48!=='all'){if(!part48)return}else if(L47?.skip('셈')){live.owe47=(live.owe47||0)+dt;return}else{L47?.did('셈');live.api.advance(dt+(live.owe47||0)+(G.Flow48?.owe||0));live.owe47=0;if(G.Flow48)G.Flow48.owe=0}const t=live.api.stats().time;if(!(t-live.occ26<.25)){live.occ26=t;G.Occupied26?.tick(G.B5?.C)}}catch(e){fail(e)}}
 life.paint=(key,renderer,camera)=>{if(!live?.on||live.key!==key)return;try{live.paint(renderer,camera)}catch(e){fail(e)}}
 // 층에 들어갈 때 몸 그림까지 받은 뒤 보여 줌
 life.settle=()=>live||food?Promise.race([Promise.resolve(food).then(()=>live&&Promise.all([live.api.ready,live.loaded])).catch(()=>0),new Promise(r=>setTimeout(r,4000))]):null
 life.outside=()=>{clear()}// 거리에서는 안 그리고 안 셈
 const rest=life.stats
 life.stats=()=>live?.on?{...rest(),...live.api.stats()}:rest()
 Object.defineProperty(life,'roster',{get:()=>live?.on?live.api.roster:[]})
 G.People6Kit.nearBody=nearBody;G.People6Kit.family37=family
 G.People6={get live(){return live},get off(){return off}}
})(globalThis,THREE)
