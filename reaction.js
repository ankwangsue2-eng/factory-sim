// 사고 때 주변 사람 반응 AI (reaction.js) — 설계: docs/reaction_ai.md (2026-12-10, 광수 "사고 나면 다들 가만히 있는 건 뭐야")
// 기존 사고 흐름(index 큰 사고 G.ev · response.js 대응 · minor.js 잔사고 · fire.js 화재)은 고치지 않고 바깥에서 지켜보다가,
// 역할이 없는 '가만히 있는' 사람에게만 반응 버전(놀람·얼어붙음·구경·걱정·물러섬·모여서 웅성·기계 정지·전화·말리기·대피 준비)을 섞어서 줌.
// 걷기는 S.walk(길찾기·지게차 구역·겹침 규칙 그대로), 끝나면 원래 자리로 걸어서 돌아가 하던 일로(override 놓고 replan).
(function(){
const boot=()=>{const S=window.SIM;if(!S||!S.W||S.W.length<13||!S.OFF||!S.gridP||!window.__resp||!S.FIRE){setTimeout(boot,400);return}try{init(S)}catch(e){console.warn('reaction init',e)}};boot();
function init(S){
const {THREE,V,G,W,OFF}=S;const scene=S.scene;
const D2=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const R=Math.random;
const inFac=p=>Math.abs(p.x)<32.6&&p.z>-22.6&&p.z<22.8;
const RX=new Map(),PEND=new Map();// PEND: 반응 도중 다른 모듈에 끌려간 사람 → 풀려나면 원래 자리로// 사람 → {gen,home,kind,ev,end}
const API={off:false,log:[],stats:[],RX};window.REACT=API;S.REACT=API;
const note=t=>{API.log.push(G.day+'일 '+Math.floor(G.t/60)+':'+String(Math.floor(G.t%60)).padStart(2,'0')+' '+t);if(API.log.length>200)API.log.shift()};
const NOROLE=new Set(['지게차 운전','경비원','구급대원','소방대원','경찰관','근로감독관','지게차 유도']);
const typeOf=o=>o._bh&&o._bh.type||(/팀장|사장|반장/.test(o.role||'')?'베테랑':'성실');
const isLead=o=>o.role==='반장'||o.role==='안전관리자'||o.role==='생산팀장';
// ---------- 말풍선 ----------
const TAGS=[];
function say(o,txt,col,sec){if(!S.floatTag)return;for(let i=TAGS.length-1;i>=0;i--)if(TAGS[i].w===o){scene.remove(TAGS[i].t);TAGS.splice(i,1)}const t=S.floatTag(txt,col||'#455a64');t.scale.multiplyScalar(.5);scene.add(t);TAGS.push({t,w:o,s:sec||2.5})}
function tagStep(dt){for(let i=TAGS.length-1;i>=0;i--){const c=TAGS[i];c.s-=dt;const p=c.w.root.position;c.t.position.set(p.x,p.y+2.3,p.z);if(c.s<=0||!c.w.root.visible){scene.remove(c.t);if(c.t.material){c.t.material.map&&c.t.material.map.dispose();c.t.material.dispose()}TAGS.splice(i,1)}}}
// 자세(response.js 놀람 자세 재사용: hands·mouth·wave / 휴대폰)
const RS=()=>window.__resp;
function pose(o,name){const r=RS();if(!r)return;if(!o._rp)try{r.phone(o,false)}catch(e){}if(o._rp)o._rp.pose=name||null}
function phone(o,on){const r=RS();if(r)try{r.phone(o,on)}catch(e){}}
// ---------- 누구에게 줄 수 있나 ----------
function busyElse(o){// 다른 모듈이 맡긴 일(역할) — 건드리지 않음
 if(o.exempt||o._foAuth||o.state==='down'||o.cur==='Death'||(o.cas&&!o.cas.done))return true;
 if(o.override&&!(RX.has(o)&&RX.get(o).gen===o.override))return true;return false}
function okP(o){return o&&o.root&&o.root.visible&&o.root.parent===scene&&!o.dead&&!(o.absent>0)&&!o._hid&&!NOROLE.has(o.role)&&o.state!=='home'&&o.state!=='in'}
// ---------- 걷기 ----------
function* walkMax(o,to,max,run){const g=S.walk(o,to,run);let t=0;try{while(t<max){if(g.next().done)return true;t+=G.dt;yield}}finally{try{g.return()}catch(e){}}return false}
const freeAt=(x,z)=>{const c=S.cell(x,z);return S.free(S.gridP,c[0],c[1])};
const CLAIM=[];// 이번 사고에서 잡은 자리(겹침 방지)
function taken(x,z,r){for(const c of CLAIM)if(Math.hypot(c.x-x,c.z-z)<r)return true;for(const o of [...W,...OFF,...S.extras])if(o.root.visible&&o.root.parent===scene&&Math.hypot(o.root.position.x-x,o.root.position.z-z)<.9&&(o.override||o.exempt)&&!RX.has(o))return true;return false}
// 사고 지점 v 둘레 반지름 r1~r2 안에서, from에서 가까운 빈 바닥(지게차 구역 X, 같은 건물, 구급대 들어올 쪽 비움)
function ringSpot(v,from,r1,r2,opt){opt=opt||{};const gap=Math.atan2(0-v.x,24.2-v.z);const same=inFac(v);let best=null,bd=1e9;const a0=Math.atan2(from.x-v.x,from.z-v.z);
 for(let r=r1;r<=r2+.01;r+=.8)for(let i=0;i<32;i++){const a=i/32*Math.PI*2;if(!opt.away){const dg=Math.abs(Math.atan2(Math.sin(a-gap),Math.cos(a-gap)));if(dg<.55)continue}
  const x=v.x+Math.sin(a)*r,z=v.z+Math.cos(a)*r;if(inFac({x,z})!==same||!freeAt(x,z)||(S.inZone&&S.inZone(x,z))||taken(x,z,1.05))continue;
  const da=Math.abs(Math.atan2(Math.sin(a-a0),Math.cos(a-a0)));const sc=(opt.away?0:da*3)+Math.hypot(x-from.x,z-from.z)*.25+(r-r1)*.3;if(sc<bd){bd=sc;best=V(x,0,z)}}
 if(best)CLAIM.push(best);return best}
// from에서 v 반대쪽으로 dist만큼(빈 바닥)
function awaySpot(v,from,dist){const dx=from.x-v.x,dz=from.z-v.z;const L=Math.hypot(dx,dz)||1;const same=inFac(from);let best=null,bd=1e9;
 for(let k=-4;k<=4;k++){const a=Math.atan2(dx,dz)+k*.22;for(const dd of [dist,dist-2,dist+2,dist-4]){const x=v.x+Math.sin(a)*Math.max(L,dd),z=v.z+Math.cos(a)*Math.max(L,dd);if(inFac({x,z})!==same||!freeAt(x,z)||(S.inZone&&S.inZone(x,z))||taken(x,z,1.05))continue;const sc=Math.abs(k)*.5+Math.abs(dd-dist)*.2;if(sc<bd){bd=sc;best=V(x,0,z)}}}
 if(best)CLAIM.push(best);return best}
// ---------- 반응 실행 틀 ----------
function* wait(rx,sec){let t=0;while(t<sec&&!rx.end){t+=G.dt;yield}}
function* look(rx,o,v,sec){let t=0;while(t<sec&&!rx.end){t+=G.dt;S.lookAtP(o,v);yield}}
function* goHome(rx,o){pose(o,null);phone(o,false);const h=rx.home;if(o.root.position.y<2&&h.p.y<2&&D2(o.root.position,h.p)>.4){yield* walkMax(o,h.p.clone().setY(0),40)}o.root.rotation.y=h.ry;S.play(o,'Idle')}
function give(o,kind,ev,body){const rx={home:{p:o.root.position.clone(),ry:o.root.rotation.y},kind,ev,end:false,t0:G.simT||0};
 const sit=o.cur==='SitDown';
 rx.gen=(function*(){try{if(sit){S.replay(o,'StandUp');yield* S.sleep(.8)}S.play(o,'Idle');yield* body(rx);
   while(!rx.end){yield}// 끝 신호(사고 정리·구급차 떠남·불 꺼짐) 기다림
   yield* goHome(rx,o);rx.homeDone=true}
  finally{pose(o,null);phone(o,false);if(!rx.homeDone)PEND.set(o,{p:rx.home.p,ry:rx.home.ry,t:G.simT||0});if(RX.get(o)===rx)RX.delete(o);if(o.override===rx.gen){o.override=null;o.exempt=false;o.replan=true}}})();
 o.override=rx.gen;o.exempt=!!ev.stop;RX.set(o,rx);ev.count[kind]=(ev.count[kind]||0)+1;note(`${ev.name} ${o.name}(${o.role}·${typeOf(o)}) → ${kind}`);return rx}
function wantStop(ev){return !!ev.stop}// G.stop 중엔 exempt여야 걸을 수 있음
// ---------- 반응 버전 ----------
const LINE={startle:['뭐야?!','어어?!','무슨 소리야?','깜짝이야!'],worry:['괜찮아요?!','어떡해…','많이 다쳤어?'],gossip:['무슨 일이래?','누가 다쳤대','큰일이네…','구급차 불렀대?','조심해야겠다'],
 back:['위험해, 물러나!','저쪽으로 가자','가까이 가지 마'],stop:['기계 정지!','전원 내렸어요!'],stopF:['기계 끄고!','전원 내려요!'],warn:['가까이 오지 마요!','물러나세요!','구급대 길 비켜요!'],fire:['불이야?!','연기 난다!','저기 불났어!'],evac:['비상구 쪽으로!','밖으로 나갈 준비!','짐 두고 가요'],freeze:['…','어, 어…'],call:['사무실이죠? 사고 났어요','관리자님, 큰일 났어요']};
const pick=a=>a[R()*a.length|0];
const VERS={
 // 놀람: 움찔 + 반 걸음 뒤 + 외침, 그 뒤 한동안 사고 쪽을 봄
 startle:(o,ev)=>function*(rx){yield* wait(rx,ev.delay(o));S.lookAtP(o,ev.v);S.replay(o,'RecieveHit');say(o,pick(ev.fire?LINE.fire:LINE.startle),'#e65100',2.2);
  const p=o.root.position;let dx=p.x-ev.v.x,dz=p.z-ev.v.z;const L=Math.hypot(dx,dz)||1;let t=0;while(t<.5){t+=G.dt;const nx=p.x+dx/L*1.0*G.dt,nz=p.z+dz/L*1.0*G.dt;if(p.y>2||freeAt(nx,nz)&&!(S.inZone&&S.inZone(nx,nz)))p.x=nx,p.z=nz;yield}
  yield* S.sleep(.5);S.play(o,'Idle');while(!rx.end){S.lookAtP(o,ev.v);yield* wait(rx,2+R()*3);if(R()<.3)S.lookAtP(o,o.root.position.clone().add(V(R()-.5,0,R()-.5)))}},
 // 얼어붙음: 손으로 입 가리고 몇 초 그대로 → 그 뒤 물러섬
 freeze:(o,ev)=>function*(rx){yield* wait(rx,ev.delay(o));S.lookAtP(o,ev.v);S.play(o,'Idle');pose(o,'mouth');say(o,pick(LINE.freeze),'#607d8b',2.5);yield* wait(rx,2+R()*4);pose(o,null);
  if(o.root.position.y<2&&!rx.end){const sp=awaySpot(ev.v,o.root.position,D2(o.root.position,ev.v)+5);if(sp)yield* walkMax(o,sp,25)}while(!rx.end){S.lookAtP(o,ev.v);yield* wait(rx,1)}},
 // 구경: 안전거리까지 가서 봄, 가끔 옆 사람과 말·자리 옮김
 watch:(o,ev)=>function*(rx){yield* wait(rx,ev.delay(o)+.6);S.lookAtP(o,ev.v);
  const sp=o.root.position.y<2?ringSpot(ev.v,o.root.position,ev.r[0],ev.r[1]):null;if(sp&&!rx.end){say(o,ev.fire?'어디야, 어디?':'무슨 일이야?','#546e7a',2);yield* walkMax(o,sp,40,D2(o.root.position,ev.v)>15)}
  let k=0;while(!rx.end){S.lookAtP(o,ev.v);S.play(o,'Idle');yield* wait(rx,3+R()*4);if(rx.end)break;if(++k%2===0&&S.LIFE&&S.LIFE.api){try{S.LIFE.api.gst(o,'talk',2.5)}catch(e){}if(R()<.5)say(o,pick(LINE.gossip),'#546e7a',2.4)}}},
 // 걱정: 친한 동료가 통제선 밖 가장 가까운 곳까지 와서 걱정
 worry:(o,ev)=>function*(rx){yield* wait(rx,ev.delay(o)*.5);say(o,(ev.w?ev.w.name+' 씨!':'괜찮아요?!'),'#c62828',2.4);
  const sp=o.root.position.y<2?ringSpot(ev.v,o.root.position,ev.r[0]-1.5,ev.r[0]+1.5):null;if(sp)yield* walkMax(o,sp,40,true);S.lookAtP(o,ev.v);pose(o,'mouth');yield* wait(rx,3);pose(o,null);
  while(!rx.end){S.lookAtP(o,ev.v);yield* wait(rx,4+R()*3);if(!rx.end&&R()<.5)say(o,pick(LINE.worry),'#c62828',2.2)}},
 // 물러섬·도망: 사고 반대쪽으로 크게 물러남
 flee:(o,ev)=>function*(rx){yield* wait(rx,ev.delay(o));S.lookAtP(o,ev.v);if(R()<.5){S.replay(o,'RecieveHit');yield* S.sleep(.6)}say(o,pick(LINE.back),'#6d4c41',2.2);
  const sp=o.root.position.y<2?awaySpot(ev.v,o.root.position,ev.fire?18:14):null;if(sp)yield* walkMax(o,sp,40,true);S.play(o,'Idle');
  while(!rx.end){S.lookAtP(o,ev.v);yield* wait(rx,2+R()*2)}},
 // 모여서 웅성: 무리(ev.groups)의 가운데 근처로 모여 서로 보고 말함
 gather:(o,ev,grp)=>function*(rx){yield* wait(rx,ev.delay(o)+.8);S.lookAtP(o,ev.v);
  if(grp&&grp.c&&o.root.position.y<2){const c=grp.c;let sp=null;for(let i=0;i<12&&!sp;i++){const a=grp.n*1.7+i*.52,x=c.x+Math.sin(a)*.95,z=c.z+Math.cos(a)*.95;if(freeAt(x,z)&&!(S.inZone&&S.inZone(x,z))&&!taken(x,z,.85)){sp=V(x,0,z);CLAIM.push(sp)}}grp.n++;if(sp)yield* walkMax(o,sp,40);S.lookAtP(o,c)}
  let k=0;while(!rx.end){if(grp&&grp.c&&(k%3)!==2)S.lookAtP(o,grp.c);else S.lookAtP(o,ev.v);S.play(o,'Idle');if(S.LIFE&&S.LIFE.api)try{S.LIFE.api.gst(o,'talk',2.2)}catch(e){}if(R()<.45)say(o,pick(LINE.gossip),'#546e7a',2.3);k++;yield* wait(rx,2.5+R()*3)}},
 // 기계 정지: 자기 자리 앞에서 정지 버튼 → 그 자리에서 사고 쪽을 봄
 stopm:(o,ev)=>function*(rx){yield* wait(rx,ev.delay(o)*.6);const h=rx.home.ry;o.root.rotation.y=h;S.replay(o,'PickUp');yield* S.sleep(.7);say(o,pick(ev.fire?LINE.stopF:LINE.stop),'#c62828',2.2);S.play(o,'Idle');
  if(!API.stopLog||ev!==API.stopLog){API.stopLog=ev;S.log(`${o.name} — 자기 기계 비상정지 버튼 누름`,'flow')}
  while(!rx.end){S.lookAtP(o,ev.v);yield* wait(rx,3)}},
 // 전화·보고
 call:(o,ev)=>function*(rx){yield* wait(rx,ev.delay(o)+1);S.lookAtP(o,ev.v);phone(o,true);say(o,pick(LINE.call),'#1565c0',3);yield* wait(rx,6+R()*4);phone(o,false);
  while(!rx.end){S.lookAtP(o,ev.v);yield* wait(rx,2)}},
 // 말리기: 구경꾼 쪽에 서서 손 들고 막음
 warn:(o,ev)=>function*(rx){yield* wait(rx,ev.delay(o)+2.5);const sp=o.root.position.y<2?ringSpot(ev.v,o.root.position,ev.r[0]-2,ev.r[0]-1):null;if(sp)yield* walkMax(o,sp,40,true);
  S.log(`${o.name} — 모여든 사람들에게 "${ev.fire?'연기 마셔요, 물러나요!':'가까이 오지 마요, 구급대 길 비켜요!'}"`,'flow');
  while(!rx.end){const wt=[...RX.entries()].filter(([q,r])=>r.ev===ev&&(r.kind==='watch'||r.kind==='worry')).map(([q])=>q).sort((a,b)=>D2(a.root.position,o.root.position)-D2(b.root.position,o.root.position))[0];
   if(wt)S.lookAtP(o,wt.root.position);pose(o,'hands');say(o,pick(LINE.warn),'#ef6c00',2.2);yield* wait(rx,2.2);pose(o,null);yield* wait(rx,3+R()*3)}},
 // 불: 대피 준비 — 기계 끄고 가장 가까운 공장 출입문 안쪽으로
 evacp:(o,ev)=>function*(rx){yield* wait(rx,ev.delay(o));if(o.root.position.y<2&&inFac(o.root.position)){S.replay(o,'PickUp');yield* S.sleep(.6)}say(o,pick(LINE.evac),'#2e7d32',2.2);
  if(o.root.position.y<2&&inFac(o.root.position)){const ex=[V(0,0,20.6),V(14.4,0,20.6),V(-22.5,0,20.4)].filter(e=>D2(e,ev.v)>9).sort((a,b)=>D2(a,o.root.position)-D2(b,o.root.position))[0];
   if(ex){const sp=ringSpot(ex,o.root.position,1,4.2,{away:true});if(sp)yield* walkMax(o,sp,45)}}
  while(!rx.end){S.lookAtP(o,ev.v);yield* wait(rx,2+R()*3);if(!rx.end&&R()<.25)say(o,pick(LINE.gossip),'#546e7a',2)}}};
// ---------- 버전 고르기(성격·역할·거리·높이로 점수, 같은 버전 많으면 깎아서 섞음) ----------
function score(o,ev,d){const t=typeOf(o),up=o.root.position.y>2,far=d>ev.near,sit=o.cur==='SitDown',out=!inFac(o.root.position)&&!up;const s={};
 const fr=ev.w&&S.LIFE&&S.LIFE.mind?(()=>{try{const r=S.LIFE.mind(o).rel[ev.w.name];return r?r.f+r.gr*.5:0}catch(e){return 0}})():0;
 s.startle=d<ev.near?1.1:.35;
 s.freeze=d<ev.near&&!up?(t==='신입'?.55:t==='덜렁'?.3:.08):0;
 s.watch=up||sit||o.carry?0:(t==='수다'?.9:t==='덜렁'?.8:t==='느긋'?.6:t==='신입'?.25:.4)*(ev.fire?.45:1)*(d<35?1:.4);
 s.worry=ev.w&&!up&&!o.carry&&fr>.18?1.2+fr:0;
 s.flee=up||sit?0:(t==='신입'?.9:t==='느긋'?.5:t==='성실'?.35:.2)*(ev.fire?1.8:1)*(d<ev.near?1.3:.5);
 s.gather=up||sit||o.carry||!far?0:(t==='수다'?1:t==='베테랑'?.6:.5);
 s.stopm=(o.role==='프레스'||o.role==='조립'||o.role==='2층 작업발판')&&o.state==='work'&&!o.carry?(t==='성실'||t==='베테랑'?1:.55):0;
 s.call=(OFF.includes(o)?.9:0)+(t==='베테랑'?.2:0)+(sit?.6:0);
 s.warn=(isLead(o)||t==='베테랑')&&!up&&!sit&&!ev.warned?(isLead(o)?2:.5):0;
 s.evacp=ev.fire&&!up?(d>ev.near?1.6:.6)*(t==='성실'||t==='베테랑'?1.2:1):0;
 if(out){s.watch*=.3;s.gather*=.3;s.flee*=.3;s.evacp=0;s.stopm=0;s.warn=0}
 return s}
function choose(o,ev,d){const s=score(o,ev,d);let tot=0;const ks=[];for(const k in s){let v=s[k];if(!(v>0))continue;v*=Math.pow(.55,ev.count[k]||0);if(k==='freeze'&&(ev.count.freeze||0)>=Math.max(1,ev.n0*.1))v=0;if(k==='warn'&&ev.warned)v=0;ks.push([k,v]);tot+=v}
 if(!tot)return 'startle';let r=R()*tot;for(const [k,v] of ks){r-=v;if(r<=0)return k}return ks[ks.length-1][0]}
// ---------- 사고 하나 ----------
let EV=null;
function mkEv(kind,v,w,opt){CLAIM.length=0;const ev=Object.assign({kind,v:v.clone(),w,t:0,count:{},done:new Set(),reserve:new Set(),stop:false,near:16,r:[8,10.5],n0:0,warned:false,groups:[],name:kind+'@'+v.x.toFixed(0)+','+v.z.toFixed(0)},opt||{});
 ev.delay=o=>Math.min(2.6,D2(o.root.position,ev.v)*.05)+R()*.5;ev.home=o=>(RX.get(o)||{home:{p:o.root.position}}).home.p;
 if(ev.v.y<2)ev.v.y=0;API.stats.push({kind,day:G.day,t:Math.round(G.t),count:ev.count});if(API.stats.length>60)API.stats.shift();note('사고 시작 '+ev.name);return ev}
function cands(ev,maxD){const out=[];for(const o of [...W,...OFF]){if(o===ev.w||ev.done.has(o)||ev.reserve.has(o)||!okP(o)||busyElse(o)||RX.has(o))continue;const d=D2(o.root.position,ev.v);if(d>maxD)continue;out.push([o,d])}return out.sort((a,b)=>a[1]-b[1])}
function assign(ev,list){if(!list.length)return;ev.n0=Math.max(ev.n0,list.length+ev.done.size);
 // 멀리 있는 사람 중 모여서 웅성: 가까운 2~4명을 한 무리로
 for(const [o,d] of list){if(ev.done.has(o)||RX.has(o))continue;let k=choose(o,ev,d);
  let grp=null;if(k==='gather'){grp=ev.groups.find(g=>g.n<4&&D2(g.c,o.root.position)<9);if(!grp){const c=o.root.position.clone().setY(0);const mates=list.filter(([q,dq])=>q!==o&&!ev.done.has(q)&&!RX.has(q)&&D2(q.root.position,c)<8&&q.root.position.y<2&&!q.carry&&q.cur!=='SitDown');if(!mates.length)k='startle';else{grp={c,n:0};ev.groups.push(grp)}}}
  if(k==='warn')ev.warned=true;
  if((k==='watch'||k==='worry'||k==='flee'||k==='gather'||k==='evacp'||k==='warn'||k==='freeze')&&o.carry)k='startle';
  if(o.cur==='SitDown'&&k!=='call')k='call';
  ev.done.add(o);give(o,k,ev,VERS[k](o,ev,grp))}}
function summary(ev){const L={startle:'놀람',freeze:'얼어붙음',watch:'구경',worry:'걱정해 다가감',flee:'물러섬',gather:'모여서 웅성',stopm:'기계 정지',call:'전화·보고',warn:'말리기',evacp:'출입문 쪽 대피 준비',mglance:'돌아봄',mcheck:'다가가 살핌'};const a=Object.entries(ev.count).filter(([k,n])=>n>0).map(([k,n])=>`${L[k]||k} ${n}`);if(a.length)S.log(`주변 사람들 — ${a.join(' · ')}`,'flow')}
function endEv(ev,why){if(!ev||ev.ended)return;ev.ended=true;note('끝 '+ev.name+' '+why);
 // 차례로(0.3~3초 간격) 원래 자리로
 [...RX.values()].filter(r=>r.ev===ev).forEach((r,i)=>{r.endAt=(G.simT||0)+(why==='now'?0:.3+R()*3+i*.15)})}
function stepEnd(){const t=G.simT||0;for(const r of RX.values())if(!r.end&&r.endAt!=null&&t>=r.endAt)r.end=true}
// ---------- 큰 사고(G.ev) ----------
function bigStep(){const e=G.ev,C=RS()&&RS().C;
 if(e&&e.alarm&&C&&C.ev===e&&!(EV&&EV.src===e)){if(EV&&!EV.ended)endEv(EV,'now');EV=mkEv('큰 사고',C.v,e.w,{src:e,stop:true,near:16,r:[8.5,11]});EV.c=C}
 if(!EV||EV.kind!=='큰 사고')return;
 if(EV.src!==G.ev){if(!EV.ended)endEv(EV,'사고 끝');return}
 if(EV.ended)return;const ev=EV;const Cn=ev.c;
 // response.js가 역할을 다 나눈 뒤(C.step>=2)부터, 30초 동안 1초마다 새로 '비어 있는' 사람을 찾아 반응 줌(멀리서 돌아본 사람은 그 뒤 비게 됨)
 if(Cn.step>=2&&Cn.t>3&&Cn.t<35&&(!ev.scanT||Cn.t-ev.scanT>1)){ev.scanT=Cn.t;assign(ev,cands(ev,60))}
 if(ev.t0==null&&Cn.step>=2)ev.t0=Cn.t;if(Cn.t>12&&!ev.sum){ev.sum=1;summary(ev)}
 // 끝: 환자 싣고 떠남 → 사람들 제자리로(반장 지시) / 사망 사고 전원 집합은 index가 넘겨받음
 if(Cn.loaded&&!ev.ended){endEv(ev,'구급차 떠남');if(!ev.src.death)S.log('반장 — "다들 자기 자리로 돌아가서 대기해요"','flow')}}
// ---------- 화재 ----------
function fireStep(){const FI=S.FIRE,f=FI&&FI.state;
 if(f&&f.active&&(!EV||EV.src!==f)){if(EV&&!EV.ended)endEv(EV,'now');EV=mkEv('화재',f.base,null,{src:f,fire:true,near:14,r:[10,13]})}
 if(!EV||EV.kind!=='화재')return;const ev=EV;
 if(!f||ev.src!==f||!f.active){if(!ev.ended){endEv(ev,'불 꺼짐');if(G.fire===false&&!G.ev)S.log('불 꺼짐 — 물러나 있던 사람들 자기 자리로','flow')}return}
 if(ev.ended)return;ev.stop=!!G.stop;
 if(f.phase==='evac'){if(!ev.evNote){ev.evNote=1;note('대피 — fire.js가 넘겨받음')}return}// 대피는 fire.js가(take로 내 반응을 끊고 데려감)
 // 발견("불이야") 0.6초 뒤: 가까운 사람(14 m 안) / 비상벨: 공장 전체
 const lvl=f.alarm?60:f.found&&f.t>.6?ev.near:0;if(!lvl)return;
 if(!ev.res){ev.res=1;// 예비 2명: fire.js가 소화전 담당으로 데려갈 수 있게 자리에서 불 쪽만 봄(override 없이)
  cands(ev,30).filter(([o])=>W.includes(o)&&o.root.position.y<2&&!o.carry).slice(0,2).forEach(([o])=>ev.reserve.add(o))}
 if(!ev.scanT||f.t-ev.scanT>1){ev.scanT=f.t;if(f.alarm&&!ev.alNote){ev.alNote=1;ev.stop=true}
  const list=cands(ev,lvl);assign(ev,list);if(f.alarm&&f.t>8&&!ev.sum){ev.sum=1;summary(ev)}}
 // 예비 사람: 불 쪽 보기
 for(const o of ev.reserve){if(o.override||o.exempt||!o.root.visible)continue;S.lookAtP(o,ev.v)}}
// ---------- 잔사고(minor.js): run을 감싸서 시작을 알아챔 ----------
function wrapMinor(){const M=S.MINOR;if(!M)return;for(const mi of M){if(mi._rxw)continue;mi._rxw=1;const run=mi.run;mi.run=function*(w,s){try{onMinor(w,mi)}catch(e){console.warn('react minor',e)}yield* run.call(this,w,s)}}}
function onMinor(w,mi){if(API.off||G.ev||G.fire)return;const v=w.root.position.clone();const ev={kind:'잔사고',v,w,count:{},done:new Set(),stop:false,name:'잔사고@'+v.x.toFixed(0)+','+v.z.toFixed(0)};
 const list=[];for(const o of [...W,...OFF]){if(o===w||!okP(o)||busyElse(o)||RX.has(o)||o.carry||o.cur==='SitDown')continue;const d=D2(o.root.position,v);if(d>9||Math.abs(o.root.position.y-v.y)>1.5)continue;list.push([o,d])}
 list.sort((a,b)=>a[1]-b[1]);let checker=null;
 for(const [o,d] of list.slice(0,3)){const fr=(()=>{try{const r=S.LIFE.mind(o).rel[w.name];return r?r.f+r.gr*.5:0}catch(e){return 0}})();
  const chk=!checker&&d<7&&(fr>.12||R()<.35)&&o.root.position.y<2;if(chk)checker=o;
  const rx={home:{p:o.root.position.clone(),ry:o.root.rotation.y},kind:chk?'mcheck':'mglance',ev,end:false};
  rx.gen=(function*(){try{yield* S.sleep(.2+R()*.6);S.lookAtP(o,w.root.position);S.play(o,'Idle');say(o,chk?'괜찮아? 어디 봐':pick(['괜찮아?','조심해!','다쳤어?']),'#ef6c00',2);
    if(chk){const sp=ringSpot(w.root.position,o.root.position,1.3,2.2,{away:true});if(sp)yield* walkMax(o,sp,15);S.lookAtP(o,w.root.position);yield* S.sleep(2.5+R()*2);yield* goHome(rx,o)}
    else yield* S.sleep(1.5+R()*1.5);o.root.rotation.y=rx.home.ry}
   finally{if(RX.get(o)===rx)RX.delete(o);if(o.override===rx.gen){o.override=null;o.exempt=false;o.replan=true}}})();
  o.override=rx.gen;RX.set(o,rx);ev.count[rx.kind]=(ev.count[rx.kind]||0)+1}
 if(list.length){API.stats.push({kind:'잔사고',day:G.day,t:Math.round(G.t),count:ev.count});note('잔사고 '+w.name+' '+JSON.stringify(ev.count));if(checker&&R()<.5)S.log(`${checker.name} — ${w.name}에게 다가가 "괜찮아? 어디 봐" 살핌`,'minor')}}
// ---------- 정리: 다른 모듈이 내 반응을 끊고 데려가면(대피·전원 집합·하루 넘김) 기록만 지움 ----------
function sweep(){for(const [o,r] of [...RX]){if(o.override!==r.gen){RX.delete(o);if(o._rp&&o._rp.pose&&!o.exempt)pose(o,null);if(!r.homeDone)PEND.set(o,{p:r.home.p,ry:r.home.ry,t:G.simT||0})}else if(!o.root.visible||o.dead){try{r.gen.return()}catch(e){}}}
 // 끌려갔던 사람이 풀려나면(작업중지 풀림) 원래 자리로 걸어서
 const t=G.simT||0;for(const [o,h] of [...PEND]){if(!okP(o)||G.closedToday||t-h.t>900||(S.PH&&S.PH()!=='작업')){PEND.delete(o);continue}if(RX.has(o)){PEND.delete(o);continue}
  if(o.override||o.exempt||G.stop)continue;PEND.delete(o);const p=o.root.position;if(p.y>2||h.p.y>2||D2(p,h.p)<1.2)continue;
  const g=(function*(){try{yield* walkMax(o,V(h.p.x,0,h.p.z),45);o.root.rotation.y=h.ry;S.play(o,'Idle')}finally{if(o.override===g){o.override=null;o.replan=true}}})();o.override=g;API.rehome=(API.rehome||0)+1;note('제자리로 '+o.name+' '+D2(p,h.p).toFixed(1)+'m')}
 if(EV&&EV.ended&&![...RX.values()].some(r=>r.ev===EV))EV=null}
// ---------- 매 프레임 ----------
let last=performance.now();
function loop(now){requestAnimationFrame(loop);const rdt=Math.min((now-last)/1000,.05);last=now;try{
 tagStep(rdt*Math.max(1,Math.min(G.speed||1,12)));wrapMinor();
 if(API.off){for(const r of RX.values())r.end=true;return}
 bigStep();fireStep();stepEnd();
 if(EV&&EV.stop)for(const [o,r] of RX)if(r.ev===EV&&o.override===r.gen)o.exempt=true;// 작업중지 중엔 면제여야 걸음
 if(!G.ev&&!G.fire&&EV&&!EV.ended)endEv(EV,'정리');
 // 하루 넘김·작업시간 끝: 남은 반응 끝
 if(S.PH&&S.PH()!=='작업'&&!G.ev&&!G.fire)for(const r of RX.values())r.end=true;
 sweep()}catch(e){if(!loop.e){loop.e=1;console.warn('reaction',e)}}}
requestAnimationFrame(loop);
}
})();
