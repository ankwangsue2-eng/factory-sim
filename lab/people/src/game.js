// 게임(a26)에 끼우는 곳. ?people=1 일 때만 이 묶음을 받는다(&n=손님 수, 기본 320).
// packs/people.js 의 빈 Life20 자리에 들어가고, 주차장 차가 쓰는 adapter·garage 는 그대로 둔다.
;(function(G,T){
 // 주차장처럼 움직임을 밖에서 계산하는 곳이 몸 그림만 빌려 쓰는 문(packs/cars26.js)
 G.People6Kit={dress,updateMotion,staffBatch,personBatch,createProps6,carry6,rng32,reachKit,setup(linear,ground){LINEAR6=linear;GROUND6=ground}}
 const life=G.Life20,flags=new URLSearchParams(location.search)
 if(!life||life.engine6||flags.get('people')!=='1')return
 const rooms=new Map(),CAP=CAP6
 let live=null,off=false
 function fail(e){off=true;live=null;console.warn('[사람] 껐습니다:',e&&e.stack||e)}// 사람만 꺼지고 백화점은 그대로
 // 게임의 진짜 승강기 칸: 이 층에서 문이 얼마나 열렸나 · 부르기
 function cars(key){
  const all=G.lifts18?.survey?.(key),at=all?all.heights[all.index]:0
  const car=id=>G.B5?.lifts18?.cars?.[id]
  return {open:id=>car(id)?.bays?.[at]?.open||0,call:id=>{const c=car(id);if(c?.call&&!(c.bays?.[at]?.open>0))c.call(at)}}
 }
 function open(key){
  const q=G.PEOPLE_FLOOR?.[key];if(!q)return null
  let e=null
  for(const [k,old] of rooms){old.dispose();rooms.delete(k)}// 층 하나만 들고 있음(층 장면이 새로 서므로 사람도 새로)
  const staff=q.F.counters.reduce((n,c)=>n+1+ +!!c.chef+ +!!c.server+ +!!c.home2,0)+q.F.desks.length
  const want=Math.round(Number(flags.get('n'))||q.guests||320),guests=Math.max(1,Math.min(CAP-staff,want))
  const M=G.STAFF6_DATA?.models||{},sex=Object.keys(M).filter(k=>M[k].sex),folk=sex.length?sex.map(k=>[k,M[k].sex]):[['brand','F'],['desk','F'],['office','M']]
  e=createEngine(T,{[key]:q.D},{...q.P,floors:{[key]:q.F}},guests,{cap:CAP,ground:q.ground,linear:key!=='B1',floorName:key,touchData:flags.get('touch')==='0'?null:G.PEOPLE_TOUCH?.[key]||null,props:G.PROPS6_DATA?createProps6(T,G.PROPS6_DATA):null,foods:key==='B1'&&G.FOODS6_DATA&&flags.get('food')!=='0'?createFoods6(T,G.FOODS6_DATA,{linear:key!=='B1'}):null,lift:cars(key),bodies:folk.map(v=>v[1]),makeBatch:G.PEOPLE_BATCH||(G.STAFF6_DATA&&flags.get('body')!=='old'?(T,cap)=>staffBatch(T,{max:cap,budget:15e4,tex:512,pick:a=>a.role==='guest'?folk[a.face6]?.[0]:crew(a)}):personBatch)})
  e.key=key;Promise.all([e.api.ready,e.loaded]).then(()=>{e.on=true},fail)
  rooms.set(key,e);return e
 }
 // 직원 몸은 하는 일로 고름: 조리 · 홀 · 계산/안내. 옆자리 직원끼리는 다른 얼굴이 되게 차례로 돌림
 function crew(a){
  const has=G.STAFF6_DATA?.models||{},L=(a.role==='chef'?['cook']:a.role==='server'||a.role==='cash'&&a.station?.food?['cinema']:a.role==='beauty'?['brand','desk']:['desk','brand','cinema','office']).filter(k=>has[k])
  return L.length?L[a.id%L.length]:null
 }
 life.engine6=true
 life.onFloor=key=>{live=null;if(off||!key)return;try{live=open(key)}catch(e){fail(e)}}
 life.advance=dt=>{if(!live?.on||!(dt>0))return;try{if(!live.wired&&G.B5?.level===live.key&&G.B5.resize){const u=live.key==='B1'?G.Unit21:G.B5.C?.unit21;if(u?.scene){live.wired=true;live.shelves(u,()=>G.B5?.resize());if(live.hall){const M=G.Moved26||(G.Moved26={ids:new Set(),rev:0}),ids=G.FOODS6_DATA.items.chair.ids,out=live.dispose;for(const i of ids)M.ids.add(i);M.rev++;G.B5.resize();live.dispose=()=>{for(const i of ids)M.ids.delete(i);M.rev++;out()}}}}live.api.advance(dt)}catch(e){fail(e)}}
 life.paint=(key,renderer,camera)=>{if(!live?.on||live.key!==key)return;try{live.paint(renderer,camera)}catch(e){fail(e)}}
 // 층에 들어갈 때 몸 그림까지 받은 뒤 보여 줌
 life.settle=()=>live?Promise.race([Promise.all([live.api.ready,live.loaded]).catch(()=>0),new Promise(r=>setTimeout(r,4000))]):null
 life.outside=()=>{live=null}// 거리에서는 안 그리고 안 셈
 const rest=life.stats
 life.stats=()=>live?.on?{...rest(),...live.api.stats()}:rest()
 Object.defineProperty(life,'roster',{get:()=>live?.on?live.api.roster:[]})
 G.People6={get live(){return live},get off(){return off}}
})(globalThis,THREE)
