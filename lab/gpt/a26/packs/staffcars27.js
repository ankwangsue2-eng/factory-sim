/* AN'S · 지하 1층 직원 주차장에 세워 둔 차(12/27, 장부 34). 새 모형·새 그림 없음: 지하 2~5층과 같은 차 묶음(Cars26 의 25종 한 장, 반 점 규칙, 보이는 세모만).
   움직임 계산은 없음. 근무하는 낮에는 65 %, 문 닫은 뒤에는 줄어 밤에는 몇 대만. 시각이 흐를 때는 화면 밖 칸만 바꾸고(눈앞에서 생기거나 사라지지 않게), 시각을 건너뛰면 바로 맞춤.
   지하 1층은 움직이지 않는 것을 한 번 그려 두고 다시 쓰므로 화면이 멈춰 있으면 그리는 일이 늘지 않음. 끄기 &staffcars=0 */
window.StaffCars27=(()=>{
'use strict'
const on=/[?&](people|cars)=1(&|$)/.test(location.search)&&!/[?&]staffcars=0(&|$)/.test(location.search)
// 하루 분 → 채운 비율(직원이 손님보다 먼저 오고 늦게 감)
const FILL=[[240,.04],[420,.08],[510,.30],[570,.62],[600,.65],[1200,.65],[1260,.58],[1320,.24],[1380,.10],[1500,.05],[1680,.04]]
function share(m){if(m<240)m+=1440;let i=1;while(i<FILL.length-1&&FILL[i][0]<m)i++;const [a,p]=FILL[i-1],[b,q]=FILL[i];return p+(q-p)*Math.min(1,Math.max(0,(m-a)/(b-a)))}
const roll=n=>{let t=Math.imul(n^n>>>15,2246822519);t^=t>>>13;t=Math.imul(t,3266489917);return((t^t>>>16)>>>0)/4294967296}
const LIGHT=['morning','spark','ray'],USUAL=['avante','avante','avante','k5','k5','sonata','sonata','seltos','seltos','tucson','tucson','tivoli','sorento','santafe','grandeur','qm6','sm6','malibu','carnival','morning','ray']
// 칸 자료(직원 차 91칸) → 자리마다 늘 같은 차. 차로 쪽: 등을 맞댄 줄이 있으면 그 반대, 없으면 A줄=남, B줄=북
function plan(bays,head){
 const at=k=>head.cars.findIndex(c=>c.key===k),PAINT=[0,0,0,0,1,1,1,2,2,3]
 const list=bays.map((o,i)=>{
  const kind=o.label.match(/ ([^ ]+)$/)[1],num=o.label.match(/[A-Z]-\d+/)[0],r=k=>roll(i*31+k+7),pool=kind==='전기차'?['ev6']:kind==='경차'?LIGHT:USUAL
  const type=at(pool[Math.floor(r(1)*pool.length)]),c=head.cars[type],want=PAINT[Math.floor(r(2)*PAINT.length)],cat=c.cat[want].length?c.cat[want]:c.cat.find(q=>q.length)
  const north=num[0]==='B',nose=r(3)<.72,yaw=(north===nose?Math.PI:0)+(r(4)-.5)*.035 // 열에 일곱은 앞이 차로 쪽(뒤로 넣음)
  return {id:'staff'+i,num,type,paint:cat[Math.floor(r(5)*cat.length)],x:260+(o.box[0]+o.box[2])/2+(r(6)-.5)*.14,z:18-(o.box[1]+o.box[3])/2+(r(7)-.5)*.16,y:.004,yaw,live:false,rank:(kind==='장애인'?.8:0)+r(8)}
 })
 list.sort((a,b)=>a.rank-b.rank).forEach((c,i)=>{c.order=i});return list
}
async function mount({S,bays,cam,dirty}){
 if(!on||!globalThis.Cars26||!bays?.length)return null
 await Cars26.load();const all=await Cars26.everyNear(),cars=plan(bays,Cars26.head)
 // 차 지붕에 비치는 천장 등줄
 const k=document.createElement('canvas');k.width=k.height=128;const g=k.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,128,128);g.fillStyle='#d8d8d8';for(let i=2;i<128;i+=7)g.fillRect(0,i,128,1.6)
 const glow=new THREE.CanvasTexture(k)
 const st=Cars26.stage({S,D:S,overhead:glow,room:[242.5,-91.9,132.3,162.9],eyeOf:()=>{const e=cam.matrixWorld.elements,l=Math.hypot(e[8],e[9],e[10]);return {x:e[8]/l,y:e[9]/l,z:e[10]/l}}})
 st.dirty=dirty;st.single(all);st.own.sunD.value.set(3,9,-2)
 let last=null
 function fit(m,jump){const n=Math.round(cars.length*share(m));let hit=false
  for(const c of cars){const want=c.order<n;if(want===st.cars.has(c.id)||!jump&&last&&last.intersectsSphere(new THREE.Sphere(new THREE.Vector3(c.x,.8,c.z),3)))continue
   if(want)st.add({...c});else st.remove(c.id);hit=true}
  if(hit)dirty()}
 fit(globalThis.Day33?.minute??840,true)
 const off=Cars26.onClock((h,jump)=>fit(h.m,jump))
 const api={stage:st,plan:cars,share,get count(){return st.cars.size},view(span,frustum){last=frustum;st.select(span,frustum)},free(){off();st.dispose();glow.dispose();if(StaffCars27.live===api)StaffCars27.live=null}}
 StaffCars27.live=api;return api
}
return {on,share,plan,mount,live:null}
})()
