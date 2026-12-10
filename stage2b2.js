// 마스터플랜 2단계 — 2동 2-b2: 경비 2명(트럭문 초소 주간 · 야간 순찰·CCTV) + 출입카드 문 기록 (stage2b2.js, 2026-12-10)
// - 주간 경비(오경수): 06:35쯤 동쪽 큰길 보도(지도 끝)에서 걸어와 경비 쪽문(출입카드) → 초소 의자. 2동 용차가 트럭문을 드나들 때 차량번호·봉인·출입 일지(일어서서 창밖 확인 — 트럭 길로 안 나감).
//   10:30·14:30 초소 보행로(울타리 안쪽, 노란 가드레일) 따라 2동 남쪽 울타리 점검. 점심은 초소에서 도시락(자리 못 비움). 18:05 야간 경비에게 인계하고 쪽문으로 퇴근.
// - 야간 경비(서만철): 17:50 같은 길로 출근, 초소 CCTV(2동·트럭 마당)·출입 일지. 19:30·22:00·01:00·03:30·05:15 2동 순찰(초소 보행로 → 남쪽 소방차 길 → 남쪽 비상문 → 2동 안 서쪽 통로·라인 사이·검수대 → 되돌아옴, 손전등). 06:50 주간 경비에게 인계하고 퇴근.
//   정문 박경비(site.js)는 그대로(밤 00~04시 수면 — 그동안 깨어 있는 사람은 야간 경비). 격일 근무 등 실제 교대표는 단순화(STAGE2.md 3-4).
(function(){
const S=window.SIM,STG=window.STAGE2;if(!S||!STG||!STG.built)return;
const THREE=S.THREE,V=S.V,G=S.G,PI=Math.PI;
const LOG=(t,c)=>{try{S.log(t,c||'flow')}catch(e){}};const PH=()=>{try{return S.PH()}catch(e){return ''}};
const tm=(h,m)=>h*60+(m||0);
const ready=()=>S.TPL&&S.TPL.guard&&S.extras&&S.gridP&&STG.booth&&S.SITE;
function init(){
const B=STG.booth;const WAIT=V(131.2,0,45.15);const EDGE=V(166,0,46.9),SW=z=>V(B.walk.x,0,z);
const UNI={Black:'#1b2230',Shirt:'#2e3a4f',Details:'#dfe6ea',Hair:'#222'};
function mk(name,role,skin){const p=S.makePerson('guard',Object.assign({},UNI,{Skin:skin}));p.root.visible=false;Object.assign(p,{name,role,absent:0,dead:false,state:'home',site2:true,g2:true,nightStay:true});/* 저녁 정리(life.js eveSweep 18:30)에서 빼기 — 경비는 밤 근무 */S.extras.push(p);return p}
const DAY=mk('오경수','경비원','#d9a37a'),NIGHT=mk('서만철','야간 경비','#c99068');
// 손전등(야간)
{const f=new THREE.Group();const b=new THREE.Mesh(new THREE.CylinderGeometry(.025,.03,.18,8),new THREE.MeshStandardMaterial({color:'#263238'}));b.rotation.x=PI/2;f.add(b);const l=new THREE.Mesh(new THREE.CircleGeometry(.028,10),new THREE.MeshBasicMaterial({color:'#fff8c4'}));l.position.z=.091;f.add(l);
 const hb=S.boneOf&&S.boneOf(NIGHT,'FistR');if(hb&&hb!==NIGHT.g){const s=new THREE.Vector3();NIGHT.g.updateMatrixWorld(true);hb.getWorldScale(s);f.scale.set(1/s.x,1/s.y,1/s.z);hb.add(f)}else NIGHT.root.add(f);f.visible=false;NIGHT.torch=f}
function* sleep(t){let a=0;while(a<t){a+=G.dt||0;yield}}
function* line(p,to){const q=p.root.position;S.play(p,'Walk');let st=0;while(true){const dx=to.x-q.x,dz=to.z-q.z,L=Math.hypot(dx,dz);if(L<.05)break;const d=Math.min(L,1.25*(G.dt||0));q.x+=dx/L*d;q.z+=dz/L*d;if(d>0)p.root.rotation.y=Math.atan2(dx,dz);if((st+=G.dt||0)>240)break;yield}q.x=to.x;q.z=to.z;S.play(p,'Idle')}
function* path(p,pts){for(const t of pts)yield* line(p,t)}
const EX=(p,on)=>{p.exempt=on;try{window.CROWD&&CROWD.exempt(p,on)}catch(e){}};
// 출근: 지도 동쪽 끝 보도 → 쪽문 → 초소 문 → 의자(초소 안은 격자 밖 — 직선으로 걷고 그동안 밀어내기 예외)
function* comeIn(p){p.root.position.set(EDGE.x,.15,EDGE.z);p.root.visible=true;p.state='in';EX(p,true);
 yield* path(p,[SW(46.9),B.wicketOut,B.wicketIn,WAIT]);EX(p,false)}/* 초소 앞 보행로 끝에서 멈춤 — 앉는 건 아래 handIn/back(앞 근무자가 있으면 나갈 때까지 비켜서 기다림) */
function* sit(p){EX(p,true);yield* line(p,B.seat);p.root.rotation.y=B.seatF;S.replay(p,'SitDown');p.atBooth=true;yield* sleep(.9)}
function* stand(p){if(p.atBooth){S.replay(p,'StandUp');yield* sleep(.9);p.atBooth=false}S.play(p,'Idle')}
function* outDoor(p){yield* stand(p);EX(p,true);yield* path(p,[B.door,B.doorOut]);EX(p,false)}
function* goHome(p){yield* stand(p);EX(p,true);yield* path(p,[B.door,B.doorOut,B.wicketIn,B.wicketOut,SW(46.9),EDGE]);p.root.visible=false;p.state='home';EX(p,false)}
function* back(p){EX(p,true);if(p.root.position.distanceTo(B.seat)>1.6)yield* path(p,[B.doorOut,B.door]);yield* sit(p)}
function* gridWalk(p,pts,stop){for(const t of pts){const g=S.walk(p,S.freeV?S.freeV(t):t);let a=0;while(true){if(stop&&stop())return false;const r=g.next();if(r.done)break;if((a+=G.dt||0)>300)break;yield}}return true}
const occupied=()=>[DAY,NIGHT].find(o=>o.atBooth);
// 초소 자리는 하나: 교대 때는 들어오는 사람이 초소 앞(문 밖)에 서서 인계받고, 나가는 사람이 나간 뒤 앉음
function* handIn(p,other,msg){if(other.atBooth||other._busy){EX(p,true);yield* line(p,WAIT);S.lookAtP(p,B.seat);S.play(p,'Idle');let a=0;while((other.atBooth||other._busy)&&a<60){a+=G.dt||0;yield}LOG(msg)}yield* back(p)}
// 주간 경비
const onDay=()=>{const t=G.t;return t>=tm(6,35)&&t<tm(18,5)};
const onNight=()=>{const t=G.t;return t>=tm(17,50)||t<tm(6,55)};
let truckSeen=null,lastTr='';
function* dayBrain(){const p=DAY;while(true){
  if(!onDay()||G.closedToday&&!p.root.visible){if(p.root.visible){p._busy=true;if(NIGHT.root.visible)LOG(`트럭문 초소 — 주간 경비 ${p.name} → 야간 경비 ${NIGHT.name}: 오늘 2동 용차 출입 ${p._nTr||0}회, 특이사항 없음(인계)`);yield* goHome(p);p._busy=false}yield;continue}
  if(!p.root.visible){p._nTr=0;yield* comeIn(p);LOG(`트럭문 초소 — 주간 경비 ${p.name} 출근, 출입카드로 쪽문 열고 초소 근무 시작`);continue}
  if(!p.atBooth){if(occupied()&&occupied()!==p){yield* handIn(p,NIGHT,`트럭문 초소 — 야간 경비 ${NIGHT.name} → 주간 경비 ${p.name}: 밤사이 순찰 ${NIGHT._nP||0}번, 이상 없음(인계)`)}else yield* back(p);continue}
  // 트럭 드나듦(2동 용차): 일어서서 창밖 확인 → 일지
  const tk=STG.A&&STG.A.truck&&STG.A.truck();const st=tk?tk.state:'';if(st!==lastTr){const prev=lastTr;lastTr=st;
   if(st==='in'||st==='out'){p._nTr=(p._nTr||0)+(st==='in'?1:0);yield* stand(p);S.lookAtP(p,V(143,1.5,44));S.replay(p,'PickUp');yield* sleep(1.6);
    LOG(st==='in'?`트럭문 초소 ${p.name} — 2동 용차 들어옴: 차량번호·납품서 확인, 출입 일지 기록, 트럭문 열어 줌`:`트럭문 초소 ${p.name} — 2동 용차 나감: 출하 서류·짐칸 봉인 확인, 출입 일지 기록`);yield* sit(p);continue}}
  const t=G.t;
  if(PH()==='작업'&&((t>=tm(10,30)&&p._r1!==G.day)||(t>=tm(14,30)&&p._r2!==G.day&&t<tm(16)))){if(t<tm(14))p._r1=G.day;else p._r2=G.day;
   yield* outDoor(p);const ok=yield* gridWalk(p,[V(124,0,45.2),V(115.2,0,45.2)],()=>!onDay()||G.fire);S.play(p,'Idle');yield* sleep(2);
   if(ok)LOG(`트럭문 초소 ${p.name} — 초소 보행로 따라 2동 남쪽 울타리·소방차 길 점검(적치물 없음)`);yield* gridWalk(p,[V(124,0,45.2),B.doorOut]);yield* back(p);continue}
  if(t>=tm(12,5)&&p._l!==G.day){p._l=G.day;LOG(`트럭문 초소 ${p.name} — 초소를 비울 수 없어 싸 온 도시락으로 점심`)}
  yield}}
// 야간 경비
const PAT=[tm(19,30),tm(22),tm(1),tm(3,30),tm(5,15)];
const ROUTE=[V(124,0,45.2),V(115.2,0,45.2),V(100,0,43),V(77,0,41.4),V(77,0,38.6),V(77,0,31.5),V(57,0,29.5),V(56.2,0,8),V(56.2,0,-15),V(74.5,0,-17.5),V(74.5,0,-8.5),V(84,0,-8.5),V(74.5,0,1),V(84,0,10),V(90.5,0,25.5),V(77,0,31.5),V(77,0,38.6),V(77,0,41.4),V(100,0,43),V(115.2,0,45.2),V(124,0,45.2),B.doorOut];
function patK(){const t=G.t;for(let i=PAT.length-1;i>=0;i--){const a=PAT[i];if(t>=a&&t<a+60)return i}return -1}
function* nightBrain(){const p=NIGHT;let done={};while(true){
  if(!onNight()){if(p.root.visible){p._busy=true;yield* goHome(p);p._busy=false;LOG(`야간 경비 ${p.name} 퇴근`)}done={};yield;continue}
  if(!p.root.visible){p._nP=0;done={};yield* comeIn(p);continue}
  if(!p.atBooth){if(occupied()&&occupied()!==p){yield* handIn(p,DAY,`트럭문 초소 — 주간 경비 ${DAY.name} → 야간 경비 ${p.name}: 낮 2동 용차 ${DAY._nTr||0}회 출입, 특이사항 없음(인계)`)}else yield* back(p);continue}
  const k=patK();if(k>=0&&!done[k]&&!G.fire&&!(G.ev&&G.ev.alarm)){done[k]=1;p._nP=(p._nP||0)+1;yield* outDoor(p);p.torch.visible=PH()==='밤';
   LOG(`야간 경비 ${p.name} — 2동 순찰 시작(손전등): 남쪽 비상문 → 서쪽 통로 → 라인 사이 → 검수대`);const ok=yield* gridWalk(p,ROUTE,()=>G.fire||(G.ev&&G.ev.alarm));p.torch.visible=false;
   LOG(ok?`야간 경비 ${p.name} — 2동 순찰 끝: 문 잠김·소화기 22개 자리·배터리 충전실 환기 확인, 이상 없음`:`야간 경비 ${p.name} — 순찰 중 비상 — 초소로`);if(!ok)yield* gridWalk(p,[V(115.2,0,45.2),V(124,0,45.2),B.doorOut]);yield* back(p);continue}
  yield}}
// 불·비상: 초소 근무자는 트럭문을 열어 두고(소방차) 그 자리 — 초소 밖 사람은 집결지③(fire.js가 따로 대피시키면 그쪽을 따름)
DAY.brain=dayBrain();NIGHT.brain=nightBrain();
// 처음 열었을 때(이어하기·세계 시각 맞춤) 근무 시간이면 초소에 앉은 채로 시작 — 다른 사람도 그 시각 자리에서 시작하는 것과 같음
for(const p of [DAY,NIGHT]){if(p===DAY?onDay():onNight()&&!onDay()){p.root.position.set(B.seat.x,.15,B.seat.z);p.root.visible=true;p.state='in';EX(p,true);p.root.rotation.y=B.seatF;S.replay(p,'SitDown');p.atBooth=true}}
STG.guards2={DAY,NIGHT};
// 보행자 출입카드 문: 지나간 사람 수(시험·기록)
const PG=STG.pedGate;PG.n=0;PG.who={};
setInterval(()=>{const L=[...(S.W||[]),...(S.OFF||[]),...(S.extras||[]),...((window.FAC&&FAC.people)||[])];for(const o of L){if(!o||!o.root||!o.root.visible)continue;const q=o.root.position;const side=q.z>46?1:-1;if(Math.abs(q.x-PG.x)<1.3&&Math.abs(q.z-PG.z)<2){if(o._pgS&&o._pgS!==side){PG.n++;PG.who[o.name]=(PG.who[o.name]||0)+1;if(!PG._l||PG._l!==G.day){PG._l=G.day;LOG(`2동 보행자 문 — ${o.name} 출입카드 찍고 통과(오늘 첫 통과)`,'life')}}o._pgS=side}else o._pgS=null}},250);
}
if(ready())setTimeout(init,60);else{const iv=setInterval(()=>{if(ready()){clearInterval(iv);try{init()}catch(e){console.error('stage2b2',e)}}},400)}
})();
