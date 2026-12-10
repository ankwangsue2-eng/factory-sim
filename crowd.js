// 사람 겹침·벽 통과 막기 (crowd.js) — index.html 본 스크립트 바로 뒤에 불러옴(다른 모듈보다 먼저)
// 하는 일
//  1) 명부: 화면에 나오는 모든 사람(어느 파일이 만들었든 makePerson이면 자동 등록) + 차량(움직이는 장애물)
//  2) 매 프레임 그리기 직전(모든 뇌가 움직인 뒤) 단단한 겹침 풀기: 사람 반지름 0.28m, 여러 번 반복, 공간 해시(O(n))
//     벽·물건(OB + FAC.obstacles) 안으로는 절대 밀지 않음, 2층 발판 밖·계단 옆으로도 안 밂(층 구분)
//     걷다가 벽·물건 안으로 들어가는 움직임은 미끄러지게(벽 따라) 막음
//  3) 미리 피하기: walk()가 CROWD.avoid()로 속도 후보를 시험(충돌까지 남은 시간) → 오른쪽 통행·양보·대기
//  4) 예외: CROWD.pair(a,b,최소거리)·CROWD.unpair(a,b)·CROWD.exempt(p,true/false)
//     자동 예외: 쓰러진 사람, 들것에 실린 사람·들것 드는 구급대원, 차 안(지게차 운전석 등), 숨은 사람
// 외부: window.CROWD = {add, list, step, avoid, pair, unpair, exempt, isPair, isExempt, ignored, stats, R}
(function(){
const S=window.SIM;if(!S)return;
const G=S.G;
const R=.33;                 // 사람 반지름(머리 큰 캐릭터: 머리 반지름 약 0.3m — 0.28이면 머리끼리 파고듦)
const WR=.12;                // 벽·물건 사각형을 이만큼 부풀려서 몸통이 안 박히게
const ITER=4;
const REG=new Set(),ARR=[];  // 등록된 사람
const PAIRS=new Map();       // 'id_id' → 최소거리(0이면 서로 무시)
const EX=new Set();
const ST={pushes:0,slides:0,passes:0,vpush:0,steps:0};
const pk=(a,b)=>{const x=a.root.id,y=b.root.id;return x<y?x+'_'+y:y+'_'+x};

const CROWD=window.CROWD={on:true,R,stats:ST,
 add(p){if(p&&p.root&&!REG.has(p)){REG.add(p);ARR.push(p);p.root.userData.__person=true}},
 list(){return ARR},
 pair(a,b,d){if(a&&b)PAIRS.set(pk(a,b),d==null?0:d)},
 unpair(a,b){if(a&&b)PAIRS.delete(pk(a,b))},
 exempt(p,on){if(!p)return;if(on===false)EX.delete(p);else EX.add(p)},
 isPair(a,b){return PAIRS.has(pk(a,b))},
 isExempt(p){return EX.has(p)||!!p._crAuto},
 ignored(p){return ignored(p)},
 rects(){buildRects();return RECTS||[]},
 step,avoid};

// ---------- 명부 보충(1초마다 목록들 훑기) ----------
let scanT=-9;
function scan(){for(const a of [S.W,S.extras,S.OFF,S.medics,S.FFS,S.officials,window.FAC&&window.FAC.people])if(a)for(const p of a)CROWD.add(p)}

// ---------- 벽·물건(정적 장애물) ----------
let RECTS=null,RB=null,rcount=-1;const RBC=1,RBX0=-60,RBZ0=-40,RBW=140,RBH=120;
// facilities.js가 길찾기 격자를 다시 계산한 영역(REGS) 안의 옛 OB 사각형(옮긴 주차 차·옛 남쪽/동쪽 벽)은 실제로 없음 → 빼거나 영역 밖 부분만 남김(KEEP은 진짜 벽)
const FREGS=[[32.4,-23.6,41.6,23.6],[-32.2,22.3,-8.2,36.6]],FKEEP=[[-34,-23.4,34,-22.6],[24,22.6,33,23.4]];
function liveOB(o){const F=window.FAC;const regs=(F&&F.REGS)||FREGS,keep=(F&&F.KEEP)||FKEEP;if(!(F&&F.navReady))return [o];
 if(keep.some(k=>Math.abs(k[0]-o[0])<.01&&Math.abs(k[1]-o[1])<.01&&Math.abs(k[2]-o[2])<.01&&Math.abs(k[3]-o[3])<.01))return [o];
 let parts=[o];for(const g of regs){const nx=[];for(const q of parts){if(q[2]<=g[0]||q[0]>=g[2]||q[3]<=g[1]||q[1]>=g[3]){nx.push(q);continue}
   const cz=q[1]>=g[1]&&q[3]<=g[3],cx=q[0]>=g[0]&&q[2]<=g[2];
   if(cz&&cx)continue;
   if(cz){if(q[0]<g[0])nx.push([q[0],q[1],g[0],q[3]]);if(q[2]>g[2])nx.push([g[2],q[1],q[2],q[3]])}
   else if(cx){if(q[1]<g[1])nx.push([q[0],q[1],q[2],g[1]]);if(q[3]>g[3])nx.push([q[0],g[3],q[2],q[3]])}
   else nx.push(q)}parts=nx}return parts}
const BM=.4; // 칸에 넣을 때 여유(세밀 길찾기 0.3m까지 쓰므로)
let navSeen=false;
function buildRects(){const F=window.FAC;const nr=!!(F&&F.navReady);const n=(S.OB?S.OB.length:0)+(F&&F.obstacles?F.obstacles.length:0);
 if(n===rcount&&nr===navSeen)return;rcount=n;navSeen=nr;const r=[];if(S.OB)for(const o of S.OB)for(const q of liveOB(o))r.push(q);if(F&&F.obstacles)for(const o of F.obstacles)r.push(o);
 RECTS=r;RB=new Array(RBW*RBH);
 r.forEach((q,k)=>{const i0=Math.max(0,Math.floor((q[0]-BM-RBX0)/RBC)),i1=Math.min(RBW-1,Math.floor((q[2]+BM-RBX0)/RBC)),j0=Math.max(0,Math.floor((q[1]-BM-RBZ0)/RBC)),j1=Math.min(RBH-1,Math.floor((q[3]+BM-RBZ0)/RBC));
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const c=j*RBW+i;(RB[c]||(RB[c]=[])).push(q)}})}
const inStairBox=(x,z)=>x>1.2&&x<6.8&&z>.3&&z<3.2;
// 길찾기 격자(gridP)에서 열린 칸(문 등)은 벽 아님: 사각형에 닿고 + 격자도 막힌 곳만 벽
const gridBlk=(x,z)=>{const c=S.cell(x,z);return !S.free(S.gridP,c[0],c[1])};
let IGN=null; // 지금 검사하는 사람이 들어가도 되는 방(사각형) 목록
function solidR(x,z){if(!RB)return false;const i=Math.floor((x-RBX0)/RBC),j=Math.floor((z-RBZ0)/RBC);if(i<0||j<0||i>=RBW||j>=RBH)return false;const a=RB[j*RBW+i];if(!a)return false;
 for(const q of a)if(x>q[0]-WR&&x<q[2]+WR&&z>q[1]-WR&&z<q[3]+WR&&!(IGN&&IGN.includes(q)))return gridBlk(x,z);return false}
function rectAt(x,z){if(!RB)return null;const i=Math.floor((x-RBX0)/RBC),j=Math.floor((z-RBZ0)/RBC);if(i<0||j<0||i>=RBW||j>=RBH)return null;const a=RB[j*RBW+i];if(!a)return null;for(const q of a)if(x>q[0]&&x<q[2]&&z>q[1]&&z<q[3])return q;return null}
// 방처럼 쓰는 상자(속이 빈 건물): 그 사람이 거기 앉거나 3초 넘게 서 있었으면 그 사람에겐 벽이 아님(경비실 등). 경비원은 처음부터 경비실.
function learnRoom(p,dt){const q=p.root.position;const still=p.cur==='SitDown'||p.cur==='StandUp'||((p.v||0)<.1&&Math.hypot(p.vx||0,p.vz||0)<.1&&p.cur!=='Walk'&&p.cur!=='Run'&&p.cur!=='Walk_Carry');
 if(!p._rooms){p._rooms=[];if(p.role==='경비원'&&RECTS){const h=RECTS.find(r=>Math.abs(r[0]-6.5)<.01&&Math.abs(r[1]-40.5)<.01&&Math.abs(r[2]-9.5)<.01);if(h)p._rooms.push(h)}}
 if(!still){p._rmT=0;return}const r=rectAt(q.x,q.z);if(!r||p._rooms.includes(r)||(r[2]-r[0])<1.5||(r[3]-r[1])<1.5){p._rmT=0;return}/* 방만(1.5m 넘는 상자) — 가구·벽은 배우지 않음 */if(p._rmR!==r){p._rmR=r;p._rmT=0}p._rmT+=dt;if(p._rmT>3){p._rooms.push(r);ST.rooms=(ST.rooms||0)+1}}
// 차량(로컬 상자) — 지게차·트럭·버스·구급차·경찰차·감독관차·주차된 차
const VEH=[];let vehT=-99;
function vehBox(o,all){const inv=new THREE.Matrix4();o.updateMatrixWorld(true);inv.copy(o.matrixWorld).invert();const b=new THREE.Box3(),tb=new THREE.Box3(),m=new THREE.Matrix4();let any=false;
 o.traverse(c=>{if(!c.isMesh||c.isSkinnedMesh||!c.geometry)return;let pp=c,skip=false;while(pp&&pp!==o){if(pp.userData&&pp.userData.__person)skip=true;pp=pp.parent}if(skip)return;if(!c.geometry.boundingBox)c.geometry.computeBoundingBox();m.multiplyMatrices(inv,c.matrixWorld);tb.copy(c.geometry.boundingBox).applyMatrix4(m);if(!all&&(tb.max.y<.25||tb.min.y>2.2))return;b.union(tb);any=true});
 if(!any)return null;const s=o.scale;return {x0:b.min.x*s.x,x1:b.max.x*s.x,z0:b.min.z*s.z,z1:b.max.z*s.z}}
const THREE=S.THREE;
function vehicles(){if(G.simT-vehT<2&&VEH.length)return;vehT=G.simT;const list=[];const add=(o,kind)=>{if(o&&o.isObject3D)list.push([o,kind])};
 add(S.fk,'fk');add(S.fk2,'fk');add(S.truck,'car');add(S.bus,'car');add(S.amb,'car');add(S.pol,'car');add(S.insp,'car');(S.PARKED||[]).forEach(o=>add(o,'car'));
 // 화재 출동 차량(fire.js 소방차·S.MOVERS 구급차 등), 현장 차량, vehicles.js로 만든 차(수거차·냉동탑차·설비 포터 등: 바퀴 장치 → 맨 위 그룹)
 if(S.FIRE&&S.FIRE.truck)add(S.FIRE.truck,'car');(S.MOVERS||[]).forEach(o=>add(o,'car'));(S.SITE_VEHICLES||[]).forEach(o=>add(o,'car'));
 // 출퇴근 자가용(commute.js) — 서 있든 움직이든 사람에게 단단한 물체(타고 내리는 사람은 boarding 예외)
 if(window.COMMUTE&&COMMUTE.cars){for(const c of COMMUTE.cars)add(c.g,'car');for(const b of COMMUTE.bikes)if(!b.docked)add(b.g,'bike')}/* 자전거: 타고 가거나 끌고 가는 중(보관대에 선 건 보관대가 막음) — 주인은 예외(crOwn) */
 if(S.VEH&&S.VEH.rigs)for(const r of S.VEH.rigs){let o=r.s;while(o&&o.parent&&o.parent!==S.scene)o=o.parent;if(o&&o.parent===S.scene&&!list.some(e=>e[0]===o))add(o,'car')}
 (S.JACKS||[]).forEach(o=>{if(o.parent===S.scene&&o.visible)add(o,'jack')});/* 세워 둔 핸드파렛트(잭): 포크(낮음)까지 통째로 단단한 물체 — 사람이 뚫고 지나가지 않게(A_patch12) */
 for(let i=VEH.length-1;i>=0;i--)if(!list.some(e=>e[0]===VEH[i].o))VEH.splice(i,1);
 for(const [o,kind] of list){let v=VEH.find(e=>e.o===o);if(!v){v={o,kind,box:null,lx:o.position.x,lz:o.position.z,spd:0};VEH.push(v)}if(!v.box||kind==='fk'||!v.boxOK){v.box=vehBox(o,kind==='jack');v.boxOK=!!(v.box&&o.visible)}}}
function vehStep(dt){for(const v of VEH){const p=v.o.position;const d=Math.hypot(p.x-v.lx,p.z-v.lz);v.spd=dt>0?d/dt:0;v.lx=p.x;v.lz=p.z;v.on=v.box&&v.o.visible&&v.o.parent===S.scene&&p.y<1;
  if(v.on){v.c=Math.cos(v.o.rotation.y);v.s=Math.sin(v.o.rotation.y)}}}
// 차 로컬 좌표(회전 y만)
function vLocal(v,x,z){const dx=x-v.o.position.x,dz=z-v.o.position.z;return [dx*v.c-dz*v.s,dx*v.s+dz*v.c]}
function vWorld(v,lx,lz){return [v.o.position.x+lx*v.c+lz*v.s,v.o.position.z-lx*v.s+lz*v.c]}
function inVeh(v,x,z,m){const [lx,lz]=vLocal(v,x,z),b=v.box;return lx>b.x0-m&&lx<b.x1+m&&lz>b.z0-m&&lz<b.z1+m}
function solidV(x,z){for(const v of VEH){if(!v.on||v.kind==='fk')continue;if(inVeh(v,x,z,.05))return true}return false}
// 차는 서 있든 움직이든 사람에게 단단한 물체. 예외: 그 차에 타는 사람(걷는 목표가 차 상자 1m 안 = 문 자리, 목표 2.5m 안까지)·차 안에서 나타난 사람(나올 때까지)
function boarding(p,v){const t=p._wTo;if(t&&inVeh(v,t.x,t.z,1.0)&&((p.v||0)>.12||p.cur==='Walk'||p.cur==='Run'||p.cur==='Walk_Carry')){const q=p.root.position;if(Math.hypot(q.x-t.x,q.z-t.z)<2.5)return true}return p._vEx===v}
const own=(v,p)=>{const f=v.o.userData&&v.o.userData.crOwn;return !!(f&&p&&f(p))};
function vehAt(p,x,z,m){if(CROWD.vehSolid===false)return null;for(const v of VEH){if(!v.on)continue;if(own(v,p))continue;if(v.kind==='fk'&&((S.F&&S.F.ignorePeds)||(p&&p.role==='지게차 운전')))continue;if(inVeh(v,x,z,m)&&!boarding(p,v))return v}return null}
// 문 배우기: 벽을 지나가야만 하는 길(격자에 안 뚫린 문 등)에서 오래 막힌 자리는 그 뒤로 열린 곳으로 침
const DOORS=new Set();const dk=(x,z)=>(Math.round(x/.5)+512)*2048+(Math.round(z/.5)+512);
function learnDoor(x,z){for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)DOORS.add(dk(x+a*.5,z+b*.5))}
// 서 있는 차는 길을 막는 벽으로 치지 않음(버스 타기·트럭 상하차 등) — 움직이는 차만 아래에서 밀어냄
const solidG=(x,z)=>!inStairBox(x,z)&&!DOORS.has(dk(x,z))&&solidR(x,z);
// 1층에서 a→b로 가는 길에 벽이 있나(0.2m 간격)
function segBlocked(ax,az,bx,bz){const L=Math.hypot(bx-ax,bz-az);const n=Math.max(1,Math.ceil(L/.2));for(let k=1;k<=n;k++){const t=k/n;if(solidG(ax+(bx-ax)*t,az+(bz-az)*t))return true}return false}

// ---------- 층·계단 ----------
const MZ=S.MZ||4;
const okMz=(x,z)=>x>-12.65&&x<.65&&z>-4.65&&z<2.65;
function level(p){const q=p.root.position;if(S.stairSeg&&S.stairSeg(q)>=0)return 'st';if(q.y>MZ-.4&&q.y<MZ+1)return okMz(q.x,q.z)?'mz':'o';if(q.y<.6)return 'g';return 'o'}
function stairAxis(q){const P=S.STAIR;let best=null,bd=1e9;for(let i=0;i<P.length-1;i++){const a=P[i],c=P[i+1];const abx=c.x-a.x,abz=c.z-a.z,aby=c.y-a.y;const l2=abx*abx+abz*abz+aby*aby;if(l2<1e-6)continue;let t=((q.x-a.x)*abx+(q.y-a.y)*aby+(q.z-a.z)*abz)/l2;t=Math.max(0,Math.min(1,t));const px=a.x+abx*t,py=a.y+aby*t,pz=a.z+abz*t;const d=(q.x-px)**2+(q.y-py)**2+(q.z-pz)**2;if(d<bd){bd=d;const hl=Math.hypot(abx,abz)||1;best={px,pz,ux:abx/hl,uz:abz/hl}}}return best}

// ---------- 누구를 빼나 ----------
function ignored(p){const r=p.root;if(!r.visible||r.parent!==S.scene)return true;if(p.g&&p.g.visible===false)return true;if(p._hid)return true;
 if(p.dead||p.cur==='Death'||p.state==='down'||p.state==='falling')return true;if(r.position.y<-5)return true;if(EX.has(p))return true;return false}
function immovable(p){return !!(p.fixed||p.pin||p.cur==='SitDown'||p.cur==='StandUp'||p._crKin)}

// 들것: 실린 사람의 부모(들것)·S.stretcher 주변에 붙어 선 사람 = 들것 드는 사람 → 움직이지 않는 짝(서로 예외)
function stretchers(){const out=[];const st=S.stretcher;if(st&&st.visible&&st.parent===S.scene)out.push(st);
 for(const p of ARR){const pa=p.root.parent;if(pa&&pa!==S.scene&&pa.parent===S.scene&&pa.visible&&pa!==S.fk&&pa!==S.fk2&&!out.includes(pa))out.push(pa)}return out}

// ---------- 공간 해시 ----------
const HC=1.0,HM=new Map(),HK=[];
const hk=(x,z)=>((Math.floor(x/HC)+4096)*8192)+(Math.floor(z/HC)+4096);
function hashBuild(A){for(const k of HK){const a=HM.get(k);if(a)a.length=0}HK.length=0;for(const p of A){const q=p.root.position;const k=hk(q.x,q.z);let a=HM.get(k);if(!a){a=[];HM.set(k,a)}if(!a.length)HK.push(k);a.push(p)}}

// ---------- 움직이기(벽·층 지키면서) ----------
// 성공하면 true. 1층: 벽·차 안으로 새로 들어가면 축별로 미끄러짐. 2층: 발판 밖으로 안 나감. 계단: 옆으로만 ±0.3m
function tryMove(p,dx,dz){const q=p.root.position;const lv=p._crLv;
 if(lv==='st'){const ax=p._crAx;if(!ax)return false;const lat=-ax.uz*dx+ax.ux*dz;const ox=q.x-ax.px,oz=q.z-ax.pz;const cur=-ax.uz*ox+ax.ux*oz;let nl=Math.max(-.3,Math.min(.3,cur+lat));const d=nl-cur;if(Math.abs(d)<1e-5)return false;q.x+=-ax.uz*d;q.z+=ax.ux*d;return Math.abs(d)>Math.abs(lat)*.5}
 const nx=q.x+dx,nz=q.z+dz;
 if(lv==='mz'){if(okMz(nx,nz)){q.x=nx;q.z=nz;return true}if(okMz(nx,q.z)){q.x=nx;return false}if(okMz(q.x,nz)){q.z=nz;return false}return false}
 if(lv==='g'){if(p._crIn){q.x=nx;q.z=nz;return true} // 원래 벽 안(작업 자리 등)에 있던 사람은 그대로
  IGN=p._rooms&&p._rooms.length?p._rooms:null;let r=false;
  const sv=(x,z)=>solidG(x,z)||(!vehAt(p,q.x,q.z,R*.8)&&vehAt(p,x,z,R*.8));
  if(!sv(nx,nz)){q.x=nx;q.z=nz;r=true}else if(!sv(nx,q.z)){q.x=nx}else if(!sv(q.x,nz)){q.z=nz}IGN=null;return r}
 q.x=nx;q.z=nz;return true}

// ---------- 매 프레임 ----------
const A=[];
let FR=0;
function passLog(p){const q=p.root.position;(ST.passWho||(ST.passWho=[])).push((p.role||'?')+':'+(p.name||'')+'@'+q.x.toFixed(1)+','+q.z.toFixed(1)+(p.override?' ov':'')+' '+(p.cur||''));if(ST.passWho.length>80)ST.passWho.shift()}
// 걷다가 차 상자 안으로 들어가려 하면 벽처럼 막음(축별로 미끄러짐) — 원래 안에 있던 사람은 아래 밀어내기가 처리
function vehClamp(){for(const p of A){if(p._crLv!=='g'||p._crInv===0||p._cx===undefined||p._cy>.6)continue;const q=p.root.position;
  if(!vehAt(p,q.x,q.z,R*.8)||vehAt(p,p._cx,p._cz,R*.8))continue;const ox=p._cx,oz=p._cz;
  if(!vehAt(p,q.x,oz,R*.8)&&!solidG(q.x,oz))q.z=oz;else if(!vehAt(p,ox,q.z,R*.8)&&!solidG(ox,q.z))q.x=ox;else{q.x=ox;q.z=oz}
  p._crBlkF=FR;p._crT=G.simT;p._wb=(p._wb||0)+(G.dt||0);ST.vclamp=(ST.vclamp||0)+1;if(p._wb>1.2)wallReplan(p)}}
// ---------- 서 있는 차 → 길찾기 격자에 막힘 칸(움직이면 되돌림). 구급차·경찰차·감독관차·출동차(S.MOVERS)는 response.js가 따로 함 ----------
const VSTAMP=new Map(),VCELL=new Map();
function vStampStep(dt){const g=S.gridP;if(!g||CROWD.vehSolid===false)return;const own=new Set([S.amb,S.pol,S.insp,...(S.MOVERS||[])]);
 for(const v of VEH){let st=VSTAMP.get(v);const still=v.on&&v.spd<.05&&!own.has(v.o)&&v.kind!=='fk'&&v.kind!=='bike';/* 지게차는 걷기 격자에 안 찍음 — 운전자가 타러 못 가던 문제 */v.stillT=still?(v.stillT||0)+dt:0;
  const sig=v.on?(v.o.position.x.toFixed(2)+','+v.o.position.z.toFixed(2)+','+v.o.rotation.y.toFixed(2)):'';
  if(st&&(!still||st.sig!==sig)){for(const k of st.cells){g[k]=0;VCELL.delete(k)}VSTAMP.delete(v);st=null}
  if(!st&&still&&v.stillT>1){const cells=[];const b=v.box,M=.3;const c=v.o.position;const rad=Math.hypot(Math.max(-b.x0,b.x1),Math.max(-b.z0,b.z1))+M+.5;
   for(let x=c.x-rad;x<=c.x+rad;x+=GC)for(let z=c.z-rad;z<=c.z+rad;z+=GC){const ce=S.cell(x,z);const i=ce[0],j=ce[1];if(i<0||j<0||i>=GW0||j*GW0>=g.length)continue;const cx=GX+i*GC,cz=GZ+j*GC;if(!inVeh(v,cx,cz,M))continue;const k=j*GW0+i;if(!g[k]){g[k]=1;cells.push(k);VCELL.set(k,v)}}
   VSTAMP.set(v,{sig,cells});ST.vstamp=(ST.vstamp||0)+1}}
 for(const [v,st] of VSTAMP)if(!VEH.includes(v)){for(const k of st.cells){g[k]=0;VCELL.delete(k)}VSTAMP.delete(v)}}
// 벽에 1.2초 넘게 막힘 → 통과시키지 않고 길을 다시 찾게 함(walk가 현재 자리에서 다시 계산)
function wallReplan(p){p._wb=0;p._wsk=(p._wsk||0)+1;if(p._rpT>G.simT)return;p._rpT=G.simT+2.5;p.replan=true;ST.replans=(ST.replans||0)+1;passLog(p)}
function step(){if(!CROWD.on||!S.gridP)return;const dt=G.dt||0;ST.steps++;FR++;CROWD.frame=FR;
 if(G.simT-scanT>1||scanT>G.simT){scanT=G.simT;scan();buildRects();vehicles()}
 vehStep(dt);vStampStep(dt);
 // 들것 짝
 const strs=stretchers();
 A.length=0;
 for(const p of ARR){p._crKin=false;p._crAuto=false;if(ignored(p)){p._cx=undefined;continue}A.push(p)}
 if(strs.length)for(const p of A){const q=p.root.position;for(const s of strs){if(Math.hypot(q.x-s.position.x,q.z-s.position.z)<1.6){p._crKin=true;p._crAuto=true}}}
 if(!A.length)return;
 // 분류 + 벽 통과 막기(걷다가 벽 안으로 들어간 움직임은 벽 따라 미끄러지게)
 const tp=Math.max(1.6,4.5*dt);
 for(const p of A){const q=p.root.position;const tx=q.x,tz=q.z;p._crLv=level(p);if(p._crLv==='g'&&RB){learnRoom(p,dt);IGN=p._rooms.length?p._rooms:null}else IGN=null;p._crAx=p._crLv==='st'?stairAxis(q):null;p._crInv=immovable(p)?0:((p.v||0)>.2||Math.hypot(p.vx||0,p.vz||0)>.25?1:.4);
  p._crIn=!!p._crSeat; // 앉는 자리로 들어가거나 나오는 중(walk 보조가 표시)
  if(p._crLv==='g'&&p._crInv>0&&!p._crIn){if(solidG(q.x,q.z)){
    const ok=p._cx!==undefined&&p._cy<.6&&!solidG(p._cx,p._cz)&&Math.hypot(q.x-p._cx,q.z-p._cz)<tp&&!(p._wpass>G.simT);
    if(ok){// 미끄러지기: x만 / z만 / 되돌리기
     const ox=p._cx,oz=p._cz;let done=false;
     if(!segBlocked(ox,oz,q.x,oz)&&Math.abs(q.x-ox)>=Math.abs(q.z-oz)){q.z=oz;done=true}
     else if(!segBlocked(ox,oz,ox,q.z)){q.x=ox;done=true}
     else if(!segBlocked(ox,oz,q.x,oz)){q.z=oz;done=true}
     if(!done){q.x=ox;q.z=oz;p._crBlkF=FR}ST.slides++;p._crT=G.simT;p._wb=(p._wb||0)+dt;
     if(p._wb>1.2)wallReplan(p)}
    else p._crIn=true}
   else if(p._cx!==undefined&&p._cy<.6&&!(p._wpass>G.simT)&&Math.hypot(q.x-p._cx,q.z-p._cz)<tp&&Math.hypot(q.x-p._cx,q.z-p._cz)>.3&&segBlocked(p._cx,p._cz,q.x,q.z)){// 얇은 벽을 한 번에 건너뜀
     q.x=p._cx;q.z=p._cz;p._crBlkF=FR;ST.slides++;p._crT=G.simT;p._wb=(p._wb||0)+dt;if(p._wb>1.2)wallReplan(p)}
   else p._wb=Math.max(0,(p._wb||0)-dt)}}
 IGN=null;
 vehClamp();
 // 서 있는 채로 벽·가구 안에 1.5초 넘게 있으면(순간이동·생성 자리 등) 0.5m 안의 빈 곳으로 천천히 비켜 섬
 for(const p of A){if(p._crLv!=='g'||p._crInv===0||p._crSeat||p.exempt||p.cur!=='Idle'){p._idT=0;continue}const q=p.root.position;IGN=p._rooms&&p._rooms.length?p._rooms:null;
  if(!solidG(q.x,q.z)){p._idT=0;IGN=null;continue}p._idT=(p._idT||0)+dt;if(p._idT<1.5){IGN=null;continue}
  let bx=null,bz=null;for(let r=.1;r<=.51&&bx===null;r+=.1)for(let k=0;k<12;k++){const a=k/12*Math.PI*2;const x=q.x+Math.cos(a)*r,z=q.z+Math.sin(a)*r;if(!solidG(x,z)&&!solidV(x,z)){bx=x;bz=z;break}}
  IGN=null;if(bx!==null){const dx=bx-q.x,dz=bz-q.z,d=Math.hypot(dx,dz),st=Math.min(d,.8*dt);q.x+=dx/d*st;q.z+=dz/d*st;ST.eject=(ST.eject||0)+1}}
 // 움직이는 차가 사람을 밀어냄(차 쪽 로직이 멈추지 못한 경우만)
 // 차 안에서 나타난 사람(버스에서 내림 등)은 그 차 상자를 벗어날 때까지 예외
 for(const p of A){const q=p.root.position;if(p._vEx&&!(p._vEx.on&&inVeh(p._vEx,q.x,q.z,R)))p._vEx=null;if(!p._wasVis){for(const v of VEH)if(v.on&&!own(v,p)&&inVeh(v,q.x,q.z,R)){p._vEx=v;break}}p._wasVis=true}
 for(const p of ARR)if(ignored(p))p._wasVis=false;
 // 면제(exempt) 사람(작업 중 겹침 예외 — 수거원·조리원 등)도 차는 못 지나감: 차 상자 밀어내기만 따로
 for(const p of EX){const r=p.root;if(!r.visible||r.parent!==S.scene||p._hid||p.dead||p.state==='down'||r.position.y>.6||immovable(p))continue;const q=r.position;
  if(p._vEx&&!(p._vEx.on&&inVeh(p._vEx,q.x,q.z,R)))p._vEx=null;if(!p._wasVisX){for(const v of VEH)if(v.on&&inVeh(v,q.x,q.z,R)){p._vEx=v;break}}p._wasVisX=true;
  const v=vehAt(p,q.x,q.z,R*.8);if(!v)continue;if(p._cxX!==undefined&&!vehAt(p,p._cxX,p._czX,R*.8)){q.x=p._cxX;q.z=p._czX;p._crBlkF=FR;ST.vclampX=(ST.vclampX||0)+1}
  else{const b=v.box;const [lx,lz]=vLocal(v,q.x,q.z);const dl=[lx-(b.x0-R),(b.x1+R)-lx,lz-(b.z0-R),(b.z1+R)-lz];let k=0;for(let i=1;i<4;i++)if(dl[i]<dl[k])k=i;let tx=lx,tz=lz;if(k===0)tx=b.x0-R-.01;else if(k===1)tx=b.x1+R+.01;else if(k===2)tz=b.z0-R-.01;else tz=b.z1+R+.01;const [wx,wz]=vWorld(v,tx,tz);if(!solidG(wx,wz)){q.x=wx;q.z=wz}}}
 for(const p of EX){const r=p.root;if(!r.visible)p._wasVisX=false;p._cxX=r.position.x;p._czX=r.position.z}
 for(const v of VEH){if(!v.on||CROWD.vehSolid===false&&v.spd<.3)continue;if(v.kind==='fk'&&S.F&&S.F.ignorePeds)continue;const b=v.box;
  for(const p of A){if(p._crLv!=='g'||p._crInv===0)continue;const q=p.root.position;if(!inVeh(v,q.x,q.z,R*.9)||boarding(p,v)||own(v,p)||(v.kind==='fk'&&p.role==='지게차 운전'))continue;
   const [lx,lz]=vLocal(v,q.x,q.z);const dl=[lx-(b.x0-R),(b.x1+R)-lx,lz-(b.z0-R),(b.z1+R)-lz];let k=0;for(let i=1;i<4;i++)if(dl[i]<dl[k])k=i;
   let tx=lx,tz=lz;if(k===0)tx=b.x0-R-.01;else if(k===1)tx=b.x1+R+.01;else if(k===2)tz=b.z0-R-.01;else tz=b.z1+R+.01;const [wx,wz]=vWorld(v,tx,tz);
   if(tryMove(p,wx-q.x,wz-q.z))ST.vpush++}}
 // 사람끼리 겹침 풀기
 for(let it=0;it<ITER;it++){hashBuild(A);let moved=0;
  for(const a of A){const ap=a.root.position;const ix=Math.floor(ap.x/HC),iz=Math.floor(ap.z/HC);
   for(let i=ix-1;i<=ix+1;i++)for(let j=iz-1;j<=iz+1;j++){const cell=HM.get((i+4096)*8192+(j+4096));if(!cell)continue;
    for(const b of cell){if(b===a||b.root.id<a.root.id)continue;
     const bp=b.root.position;if(Math.abs(ap.y-bp.y)>1)continue;const ia=a._crInv,ib=b._crInv;if(ia===0&&ib===0)continue;
     let mind=2*R;if(PAIRS.size){const pd=PAIRS.get(pk(a,b));if(pd!==undefined){if(pd<=0)continue;mind=pd}}
     if(a._crKin&&b._crKin)continue;if(a._softT>G.simT||b._softT>G.simT)mind=Math.min(mind,.42);
     // 계단에서 마주치면: 각자 진행 방향의 오른쪽으로 비켜 서로 지나감(앞뒤로는 안 밂, 간격 0.5m)
     if(a._crLv==='st'&&b._crLv==='st'&&a._crAx&&b._crAx){mind=Math.min(mind,.5);const ex=bp.x-ap.x,ez=bp.z-ap.z;if(ex*ex+ez*ez>=mind*mind)continue;
      const lx=-a._crAx.uz,lz=a._crAx.ux;const sa=((a.vx||0)*a._crAx.ux+(a.vz||0)*a._crAx.uz)>=0?-1:1,sb=((b.vx||0)*a._crAx.ux+(b.vz||0)*a._crAx.uz)>=0?-1:1;
      const gs=Math.min(.12,mind-Math.sqrt(ex*ex+ez*ez));let s1=sa,s2=sb;if(s1===s2){const la=(ap.x*lx+ap.z*lz),lb=(bp.x*lx+bp.z*lz);s1=la<=lb?-1:1;s2=-s1}
      if(ia>0)tryMove(a,lx*s1*gs,lz*s1*gs);if(ib>0)tryMove(b,lx*s2*gs,lz*s2*gs);a._crT=b._crT=G.simT;moved++;ST.stairPass=(ST.stairPass||0)+1;continue}
     let dx=bp.x-ap.x,dz=bp.z-ap.z;const d2=dx*dx+dz*dz;if(d2>=mind*mind)continue;let d=Math.sqrt(d2);
     if(d<1e-4){const an=((a.root.id*7+b.root.id*13)%628)/100;dx=Math.cos(an);dz=Math.sin(an);d=1}else{dx/=d;dz/=d;d=Math.sqrt(d2)}
     const gap=Math.min(.35,mind-d),sw=ia+ib,wa=ia/sw,wb=ib/sw;
     let okA=true,okB=true;
     if(wa>0)okA=tryMove(a,-dx*gap*wa,-dz*gap*wa);
     if(wb>0)okB=tryMove(b,dx*gap*wb,dz*gap*wb);
     // 한쪽이 벽에 막혔으면 다른 쪽이 나머지를 맡음
     if(!okA&&ib>0)tryMove(b,dx*gap*wa,dz*gap*wa);
     if(!okB&&ia>0)tryMove(a,-dx*gap*wb,-dz*gap*wb);
     a._crT=b._crT=G.simT;if(ia>0)a._crBlkF=FR;if(ib>0)b._crBlkF=FR;moved++;ST.pushes++}}} // 사람에 막혀도 walk가 '느림'으로 알게 → 3.5초 뒤 도착 처리
  if(!moved)break}
 milling(dt);
 // 걷는 모양인데 2초 넘게 자리가 전혀 안 바뀜(걷기가 중간에 끊기고 다른 일을 기다리는 중 등) → 서 있는 모양으로
 for(const p of A){const q=p.root.position;if((p.cur==='Walk'||p.cur==='Run')&&p._sx!==undefined&&Math.abs(q.x-p._sx)<1e-4&&Math.abs(q.z-p._sz)<1e-4){p._sT=(p._sT||0)+dt;if(p._sT>2){p._sT=0;p.v=0;S.play(p,'Idle');ST.idleFix=(ST.idleFix||0)+1}}else p._sT=0;p._sx=q.x;p._sz=q.z}
 // 꼼짝 못 함 감지: 걷는 모양인데 6초 동안 0.5m도 못 갔고 그동안 겹침 풀기·벽 막기를 받았으면 → 5초간 벽 통과 허용·사람 간격 0.42m로 줄여 빠져나가게
 for(const p of A){const q=p.root.position;const walking=/Walk|Run/.test(p.cur||'')&&!G.stop;
  if(!walking||p._anT===undefined||Math.hypot(q.x-p._anX,q.z-p._anZ)>.5){p._anX=q.x;p._anZ=q.z;p._anT=G.simT;if(walking){p._stk=0;p._wsk=0}}
  else if(G.simT-p._anT>6&&p._crT>p._anT){p._softT=G.simT+5;p._wb=0;p.replan=true;ST.unstick=(ST.unstick||0)+1;p._anT=G.simT;
   // 다시 찾아도 3번(약 18초) 못 빠져나가면 마지막 수단으로 3초간 벽 통과(기록 남김)
   p._stk=(p._stk||0)+1;if(p._stk>=3){p._stk=0;p._wpass=G.simT+3;ST.passes++;passLog(p)}}
  p._cx=q.x;p._cz=q.z;p._cy=q.y}}

// ---------- 횡단보도·지게차 구역 입구에서 서성임 풀기 ----------
// 걷는 중(_wAct)인데 5초 동안 0.3m도 못 가고 횡단보도·구역 가장자리 2m 안이면 → 지게차가 실제로 가까이 움직이는 중이 아니면
// 좌우 살피기 반복·구역 앞 대기·유도원 정지(halt)·서로 양보를 풀고 길을 다시 찾게 함
const nearEdge=(x,z)=>{const L=[...(S.XWALK||[]),...(S.ZONES||[])];for(const r of L){if(x>r[0]-2&&x<r[2]+2&&z>r[1]-2&&z<r[3]+2)return true}return false};
function milling(dt){const fkm=S.fkMoving&&S.fkMoving();const fp=S.fk&&S.fk.position;
 for(const p of A){if(!(p._wAct>G.simT-.5)||G.stop&&!p.exempt){p._mlT=0;continue}const q=p.root.position;
  if(p._mlX===undefined||Math.hypot(q.x-p._mlX,q.z-p._mlZ)>.3){p._mlX=q.x;p._mlZ=q.z;p._mlT=0;continue}
  p._mlT=(p._mlT||0)+dt;if(p._mlT<5)continue;p._mlT=0;p._mlX=q.x;p._mlZ=q.z;
  if(!nearEdge(q.x,q.z))continue;
  if(fkm&&fp&&Math.hypot(fp.x-q.x,fp.z-q.z)<6)continue; // 지게차가 바로 옆에서 움직이는 중이면 기다리는 게 맞음
  p.halt=0;p.looked=1;p._zw=8;p._avPush=G.simT+2.5;p._softT=G.simT+2.5;p.replan=true;ST.unmill=(ST.unmill||0)+1;
  (ST.millWho||(ST.millWho=[])).push((p.role||'?')+':'+(p.name||'')+'@'+q.x.toFixed(1)+','+q.z.toFixed(1)+' '+(p.cur||'')+(p.override?' ov':''));if(ST.millWho.length>60)ST.millWho.shift()}}
// ---------- 미리 피하기 (walk에서 부름) ----------
// 반환: null(아무도 없음) | {wait:1} 목표 자리에 누가 서 있음 | {brk:1} 중간 지점 건너뜀 | {sx,sz,f} 방향·속도 배율
const ANG=[0,.22,-.22,.45,-.45,.75,-.75,1.1,-1.1],ANGW=[0,.22,-.22,.45,-.45,.75,-.75,1.1,-1.1,1.5,-1.5,1.9,-1.9],SPD=[1,.6,.3];
const NB=[];
function prio(o){return (o.carry?2:0)+((o.v||0)>2.2?1:0)+((o.root.id*2654435761>>>0)%1000)/1000}
function avoid(p,pos,fx,fz,vT,mid,last,L,pt){if(!CROWD.on)return null;
 // 서로 양보하다 3.5초 넘게 못 움직이면(좁은 계단 밑 등) 2.5초 동안 양보를 멈추고 간격을 줄여 비껴 지나감
 if(p._avPush>G.simT)return null;if((p._avStuck||0)>3.5){p._avStuck=0;p._avPush=G.simT+2.5;p._softT=G.simT+2.5;ST.avPush=(ST.avPush||0)+1;return null}
 NB.length=0;const lvP=pos.y;const me=prio(p);
 for(const o of ARR){if(o===p||ignored(o))continue;const q=o.root.position;if(Math.abs(q.y-lvP)>1)continue;const rx=q.x-pos.x,rz=q.z-pos.z;if(rx*rx+rz*rz>9)continue;
  let md=2*R;if(PAIRS.size){const pd=PAIRS.get(pk(p,o));if(pd!==undefined){if(pd<=0)continue;md=pd}}
  NB.push({o,rx,rz,vx:o.vx||0,vz:o.vz||0,md,w:immovable(o)?1.2:(prio(o)>me?1:.55)})}
 if(!NB.length){p._avTh=0;return null}
 // 목표 자리에 다른 사람이 서 있으면 잠깐 기다림(그 뒤 walk가 도착으로 침)
 if(last&&L<1.1){for(const n of NB){const q=n.o.root.position;if(Math.hypot(n.vx,n.vz)<.25&&(q.x-pt.x)**2+(q.z-pt.z)**2<.36)return {wait:1}}}
 const rxv=-fz,rzv=fx;
 if(mid&&L<1){for(const n of NB){const al=n.rx*fx+n.rz*fz,lat=n.rx*rxv+n.rz*rzv;if(al>0&&al<1.1&&Math.abs(lat)<.6)return {brk:1}}}
 // 마주 오는 사람 있으면 오른쪽 통행
 let onc=0;for(const n of NB){const al=n.rx*fx+n.rz*fz,lat=n.rx*rxv+n.rz*rzv;if(al>0&&al<5&&Math.abs(lat)<1.2&&(n.vx*fx+n.vz*fz)<-.3)onc=1}
 const stuck=(p._avStuck||0)>2.5;const angs=stuck?ANGW:ANG;
 const H=2.6;let best=null,bc=1e9;const lt=p._avTh||0;
 for(const th of angs){const c=Math.cos(th),s=Math.sin(th);const dx=fx*c+rxv*s,dz=fz*c+rzv*s;
  if(th!==0&&(!S.free||!okAt(pos.x+dx*.5,pos.z+dz*.5,pos.y)||!okAt(pos.x+dx*.25,pos.z+dz*.25,pos.y)))continue;
  const base=(th>0?.75:1.05)*Math.abs(th)+.35*Math.abs(th-lt)+(onc&&th<=0?.18:0);
  for(const f of SPD){const ux=dx*vT*f,uz=dz*vT*f;let col=0;
   for(const n of NB){const wx=ux-n.vx,wz=uz-n.vz;const R2=n.md*n.md;const c0=n.rx*n.rx+n.rz*n.rz-R2;const pw=n.rx*wx+n.rz*wz;let t;
    if(c0<0){t=pw>0?0:1e9}else if(pw<=0)t=1e9;else{const a=wx*wx+wz*wz;const disc=pw*pw-a*c0;t=disc<0?1e9:(pw-Math.sqrt(disc))/a}
    if(t<H){const cc=n.w*(stuck?.45:.9)/Math.max(t,.06);if(cc>col)col=cc}}
   const cost=base+1.5*(1-f)+col;if(cost<bc){bc=cost;best=[dx,dz,f,th]}}}
 // 멈춤(양보)도 후보
 {let col=0;for(const n of NB){const wx=-n.vx,wz=-n.vz;const R2=n.md*n.md;const c0=n.rx*n.rx+n.rz*n.rz-R2;const pw=n.rx*wx+n.rz*wz;let t;if(c0<0)t=pw>0?0:1e9;else if(pw<=0)t=1e9;else{const a=wx*wx+wz*wz;const disc=pw*pw-a*c0;t=disc<0?1e9:(pw-Math.sqrt(disc))/a}if(t<H){const cc=.6/Math.max(t,.06);if(cc>col)col=cc}}
  const cost=2.2+col;if(cost<bc){bc=cost;best=[fx,fz,0,lt]}}
 if(!best)return null;
 p._avTh=best[3];if(best[2]<.35)p._avStuck=(p._avStuck||0)+G.dt;else p._avStuck=Math.max(0,(p._avStuck||0)-G.dt*2);
 return {sx:best[0],sz:best[1],f:best[2]}}
function okAt(x,z,y){if(y>2)return okMz(x,z)||inStairBox(x,z);const c=S.cell(x,z);return S.free(S.gridP,c[0],c[1])}
// ---------- walk 보조: 격자 밖·막힌 칸·가구 안 목표를 세밀 길(0.25m)로 ----------
// 길찾기 격자(0.5m, 벽 0.35m 부풀림)로는 못 가는 곳: 격자 밖(사무동 서쪽), 격자에서 고립된 칸(사장실 안쪽), 가구 안 자리(소파·벤치 앉는 자리),
// 가장 가까운 열린 칸에서 목표까지 직선이 벽을 지나는 곳 → 그 구간만 세밀 격자(사각형+0.3m)로 길을 찾고, 나머지는 원래 walk(astar)
// 가구 안 자리로 들어가고 나오는 마지막 0.8m는 p._crSeat로 표시(벽 막기 안 함)
const GW0=window.NAVG.GW,GX=window.NAVG.GX0,GZ=-27,GC=.5;
let CMP=null,cmpMain=0,cmpT=-99,cmpSig=-1;
function comp(){const g=S.gridP;if(!g)return null;if(CMP&&G.simT-cmpT<4&&cmpT<=G.simT)return CMP;cmpT=G.simT;
 let sg=0;for(let k=0;k<g.length;k++)if(g[k])sg=(sg+k*2654435761)>>>0;if(CMP&&sg===cmpSig)return CMP;cmpSig=sg;
 const n=g.length,GH=n/GW0|0,L=new Int32Array(n),Q=new Int32Array(n);let lab=0,best=0,bestN=0;
 for(let k0=0;k0<n;k0++){if(g[k0]||L[k0])continue;lab++;let h=0,t=0;Q[t++]=k0;L[k0]=lab;let cnt=0;
  while(h<t){const k=Q[h++];cnt++;const i=k%GW0,j=k/GW0|0;
   if(i>0&&!g[k-1]&&!L[k-1]){L[k-1]=lab;Q[t++]=k-1}if(i<GW0-1&&!g[k+1]&&!L[k+1]){L[k+1]=lab;Q[t++]=k+1}
   if(j>0&&!g[k-GW0]&&!L[k-GW0]){L[k-GW0]=lab;Q[t++]=k-GW0}if(j<GH-1&&!g[k+GW0]&&!L[k+GW0]){L[k+GW0]=lab;Q[t++]=k+GW0}}
  if(cnt>bestN){bestN=cnt;best=lab}}
 CMP=L;cmpMain=best;return CMP}
const gfree=(i,j)=>S.free(S.gridP,i,j);
function nearFreeCell(i,j){if(gfree(i,j))return [i,j];for(let r=1;r<12;r++)for(let a=-r;a<=r;a++)for(const [di,dj] of [[a,-r],[a,r],[-r,a],[r,a]])if(gfree(i+di,j+dj))return [i+di,j+dj];return null}
const mainK=(i,j)=>gfree(i,j)&&CMP&&CMP[j*GW0+i]===cmpMain;
// 세밀 칸 막힘: 사각형 + m (격자 막힘과 상관없이 실제 물건 기준)
function rSolid(x,z,m){if(!RB)return false;const i=Math.floor((x-RBX0)/RBC),j=Math.floor((z-RBZ0)/RBC);if(i<0||j<0||i>=RBW||j>=RBH)return false;const a=RB[j*RBW+i];if(!a)return false;
 for(const q of a)if(x>q[0]-m&&x<q[2]+m&&z>q[1]-m&&z<q[3]+m)return true;return false}
const FM=.3,FC=.25;
function rList(x,z,m){const out=[];if(!RB)return out;const i=Math.floor((x-RBX0)/RBC),j=Math.floor((z-RBZ0)/RBC);if(i<0||j<0||i>=RBW||j>=RBH)return out;const a=RB[j*RBW+i];if(a)for(const q of a)if(x>q[0]-m&&x<q[2]+m&&z>q[1]-m&&z<q[3]+m)out.push(q);return out}
function esc0(x,z){const l=rList(x,z,FM);return l.length?l:null}
function rSolidEx(x,z,m,ex){if(!RB)return false;const i=Math.floor((x-RBX0)/RBC),j=Math.floor((z-RBZ0)/RBC);if(i<0||j<0||i>=RBW||j>=RBH)return false;const a=RB[j*RBW+i];if(!a)return false;
 for(const q of a)if(!ex.includes(q)&&x>q[0]-m&&x<q[2]+m&&z>q[1]-m&&z<q[3]+m)return true;return false}
function segFree(ax,az,bx,bz,m){const L=Math.hypot(bx-ax,bz-az);const n=Math.max(1,Math.ceil(L/.1));for(let k=0;k<=n;k++){const t=k/n;if(rSolid(ax+(bx-ax)*t,az+(bz-az)*t,m))return false}return true}
// 이 점은 원래 walk로 정확히 갈(올) 수 있나
function gridOK(x,z){const c=S.cell(x,z);const e=nearFreeCell(c[0],c[1]);if(!e)return false;if(!mainK(e[0],e[1]))return false;
 const ex=GX+e[0]*GC,ez=GZ+e[1]*GC;if(Math.hypot(ex-x,ez-z)>.55)return false;if(rSolid(x,z,WR))return false;return segFree(ex,ez,x,z,WR)}
// 입구 조건(빠른 판정): 이 점의 격자 칸이 큰 덩어리의 열린 칸이고, 칸 가운데에서 이 점까지 막힘 없음
function portalOK(x,z){const c=S.cell(x,z);if(!mainK(c[0],c[1]))return false;if(rSolid(x,z,WR))return false;return segFree(GX+c[0]*GC,GZ+c[1]*GC,x,z,WR)}
// 점 P에서 세밀 격자로 퍼져서, 원래 격자의 큰 덩어리(열린 칸)에 닿는 가장 가까운 곳(입구)까지 길. P가 가구 안이면 0.8m 안은 지나갈 수 있음
const FRAD=36,FN=(2*FRAD+1);const FPAR=new Int32Array(FN*FN),FQ=new Int32Array(FN*FN);
function fineSearch(px,pz,goal,score){// goal(x,z)→true면 멈춤. score가 있으면 못 찾았을 때 점수가 가장 낮은 곳까지 길(부분)
 FPAR.fill(-2);const ci=FRAD,cj=FRAD;const at=(i,j)=>[px+(i-ci)*FC,pz+(j-cj)*FC];
 // P가 가구 안이면: P를 품은 물건(사각형+0.3m)만 0.8m 안에서 지나갈 수 있음(옆 벽은 그대로 막힘)
 const own=esc0(px,pz);const pass=own?((x,z)=>!rSolidEx(x,z,FM,own)&&(!rSolid(x,z,FM)||Math.hypot(x-px,z-pz)<.8)):((x,z)=>!rSolid(x,z,FM));
 let h=0,t=0;const k0=cj*FN+ci;FPAR[k0]=-1;FQ[t++]=k0;let bk=-1,bs=score?score(px,pz):1e9;
 const path=k=>{const pts=[];let c=k;while(c>=0){const ii=c%FN,jj=c/FN|0;const [xx,zz]=at(ii,jj);pts.push({x:xx,z:zz,esc:rSolid(xx,zz,FM)});c=FPAR[c]}return pts};
 while(h<t){const k=FQ[h++];const i=k%FN,j=k/FN|0;const [x,z]=at(i,j);
  if(k!==k0&&!rSolid(x,z,FM)){if(goal(x,z))return path(k);if(score){const sc=score(x,z);if(sc<bs){bs=sc;bk=k}}}// pts: 끝(입구)→P 방향
  for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const ni=i+di,nj=j+dj;if(ni<0||nj<0||ni>=FN||nj>=FN)continue;const nk=nj*FN+ni;if(FPAR[nk]!==-2)continue;
   const [nx,nz]=at(ni,nj);if(!pass(nx,nz))continue;if(di&&dj){const [ax,az]=at(i+di,j),[bx,bz]=at(i,j+dj);if(!pass(ax,az)||!pass(bx,bz))continue}FPAR[nk]=k;FQ[t++]=nk}}
 if(bk>=0){const r=path(bk);r.partial=true;return r}return null}
// 세밀 길 다듬기(직선으로 갈 수 있는 중간점 빼기, 가구 안 구간은 그대로)
function smooth(pts){if(pts.length<3)return pts;const out=[pts[0]];let a=0;for(let b=2;b<pts.length;b++){const A=pts[a],B=pts[b];if(A.esc||B.esc||pts[b-1].esc||!segFree(A.x,A.z,B.x,B.z,FM-.04)){out.push(pts[b-1]);a=b-1}}out.push(pts[pts.length-1]);return out}
// 목표 쪽 길: 입구 → 목표
function routeTo(x,z){const r=fineSearch(x,z,portalOK);if(!r)return null;const pts=smooth(r);const last=pts[pts.length-1];last.x=x;last.z=z;return {portal:pts[0],pts:pts.slice(1)}}
// 출발 쪽 길: 현재 자리 → 입구
function routeFrom(x,z){const r=fineSearch(x,z,portalOK);if(!r)return null;const pts=smooth(r).reverse();return {portal:pts[pts.length-1],pts:pts.slice(1)}}
// 격자에서 멀리 떨어진 곳(지도 밖 도로 등)에서 출발: 격자 쪽으로 9m씩 건너뛰며 입구까지
function routeFar(x,z){const tx=Math.max(-41.5,Math.min(41.5,x)),tz=Math.max(-26.5,Math.min(57,z));if(tx===x&&tz===z)return null;const out=[];let cx=x,cz=z;
 for(let hop=0;hop<20;hop++){const r=fineSearch(cx,cz,portalOK,(a,b)=>Math.hypot(a-tx,b-tz));if(!r)return null;const pts=smooth(r).reverse();for(let i=1;i<pts.length;i++)out.push(pts[i]);
  const e=pts[pts.length-1];if(!r.partial)return {pts:out,portal:e};if(Math.hypot(e.x-cx,e.z-cz)<.5)return null;cx=e.x;cz=e.z}return null}
// 같은 방 안에서 바로: 출발 → 목표
function routeDirect(ax,az,bx,bz){if(Math.hypot(bx-ax,bz-az)>FRAD*FC*.9)return null;const r=fineSearch(bx,bz,(gx,gz)=>Math.hypot(gx-ax,gz-az)<.2);if(!r)return null;const pts=smooth(r);const last=pts[pts.length-1];last.x=bx;last.z=bz;return pts.slice(1)}
function* fineWalk(p,pts,run){const pos=p.root.position;let tt=0;const lim=10+pts.reduce((s,q,i)=>s+(i?Math.hypot(q.x-pts[i-1].x,q.z-pts[i-1].z):0),0)/.4;
 try{for(let n=0;n<pts.length;n++){const pt=pts[n];const last=n===pts.length-1;p._crSeat=!!(pt.esc||(n>0&&pts[n-1].esc)||(n===0&&rSolid(pos.x,pos.z,FM)));
  let wt=0,bestL=1e9,bt=0;p._fw=1;
  while(true){while(G.stop&&!p.exempt){p.v=0;yield}
   const dx=pt.x-pos.x,dz=pt.z-pos.z,L=Math.hypot(dx,dz);if(L<.06){pos.x=pt.x;pos.z=pt.z;break}if(!last&&L<.12)break;
   tt+=G.dt;if(tt>lim){return}
   let vT=(p.spd||1.45)*(run?2.2:1);if(last)vT=Math.min(vT,Math.max(.4,Math.sqrt(6*L)));if(p._crSeat)vT=Math.min(vT,.8);
   // 사람 피하기(walk와 같은 방식, 좁은 문에서 마주치면 한쪽이 기다림) — 옆으로 비키는 건 격자 안에서만
   let ux=dx/L,uz=dz/L;
   if(CROWD.on&&!p._crSeat){const av=avoid(p,pos,ux,uz,vT,!last,last,L,pt);if(av){if(av.brk){if(!last)break}else if(av.wait){wt+=G.dt;vT=0;if(wt>1){wt=0;if(last)break}}else{ux=av.sx;uz=av.sz;vT*=av.f}}}
   // 사람에 막혀 5초 넘게 제자리면 잠깐 간격을 줄여 비껴 지나감
   if(L<bestL-.1){bestL=L;bt=0}else{bt+=G.dt;if(bt>5){bt=0;p._softT=G.simT+3}}
   const acc=vT>p.v?2.6:5.5;p.v+=Math.max(-acc*G.dt,Math.min(acc*G.dt,vT-p.v));if(p.v<0)p.v=0;S.gaitAnim(p,run,p.v);
   if(pos.y>2.2&&window.WELFARE&&WELFARE.levelOf(pos)!==0){p.v=0;return false}/* 복지관 위층에서 1층 세밀 걷기가 이어지면 순간 내려감 → 그만둠(다시 길 찾으면 복지관 걷기로) */
   const st=Math.min(L,p.v*G.dt);let nx=pos.x+ux*st,nz=pos.z+uz*st;if((ux!==dx/L||uz!==dz/L)&&rSolid(nx,nz,FM-.1)){nx=pos.x+dx/L*st;nz=pos.z+dz/L*st}pos.x=nx;pos.z=nz;pos.y=.15;
   if(st>1e-5&&p.v>.3&&L>.12){const a=Math.atan2(ux,uz);let df=a-p.root.rotation.y;df=Math.atan2(Math.sin(df),Math.cos(df));const mx=G.dt*4.5;p.root.rotation.y+=Math.max(-mx,Math.min(mx,df*Math.min(1,G.dt*8)))}
   p.lastMove=st;yield}}}
 finally{p._crSeat=false;p._fw=0;p.lastMove=0;p.v=0}}
const W0=S.walk0||S.walk;
function* walkX(p,to,run){
 // 지게차 전용 구역(가드레일 안) 목표는 관계자가 아니면 구역 밖 가장 가까운 곳으로 — 세밀 길이 문 틈으로 들어가지 않게
 if(to&&!((to.y||0)>2)&&S.inZone&&S.isAuth&&S.inZone(to.x,to.z)&&!S.isAuth(p)&&!(S.G.stop&&(S.G.ev||S.G.fire))){to=S.freeV(new THREE.Vector3(to.x,0,to.z))}
 p._wTo=to;let ok=false;try{if(!CROWD.on||!S.gridP||!to||!(window.FAC&&FAC.navReady)){yield* driveW(p,to,run);ok=true;return}
  buildRects();comp();if(!CMP||!RB){yield* driveW(p,to,run);ok=true;return}
  const pos=p.root.position;const gS=pos.y<.6&&!(S.stairSeg&&S.stairSeg(pos)>=0),gE=!((to.y||0)>2);
  if(p._rooms&&p.role==='경비원'){yield* driveW(p,to,run);ok=true;return}
  const needS=gS&&!gridOK(pos.x,pos.z),needE=gE&&!gridOK(to.x,to.z);
  if(!needS&&!needE){yield* driveW(p,to,run);ok=true;return}
  ST.fine=(ST.fine||0)+1;
  if(needS&&needE){const d=routeDirect(pos.x,pos.z,to.x,to.z);if(d){yield* drive(p,fineWalk(p,d,run));finish(p);ok=true;return}}
  if(needS){const r=routeFrom(pos.x,pos.z)||routeFar(pos.x,pos.z);if(r&&r.pts.length)yield* drive(p,fineWalk(p,r.pts,run))}
  const rE=needE?routeTo(to.x,to.z):null;
  if(rE){yield* driveW(p,new THREE.Vector3(rE.portal.x,0,rE.portal.z),run);yield* drive(p,fineWalk(p,rE.pts,run));finish(p)}
  else yield* driveW(p,to,run);ok=true}
 finally{p._crSeat=false;if(!ok){p.v=0;p.lastMove=0;if(p.cur==='Walk'||p.cur==='Run')S.play(p,'Idle')}}}
// 걷기 한 단계씩: 지금 걷는 중(_wAct=시각) 표시 — 멈춤 감시용. 중간에 끊기면 안쪽 걷기도 정리
// 원래 걷기(astar)를 돌리다 벽 모서리에 두 번 넘게 막히면(격자 0.5m가 모서리를 잘라 먹는 곳) → 그 자리에서 세밀 길로 목표 쪽 9m를 돌아간 뒤 다시 원래 걷기
function* driveW(p,to,run){let g=W0(p,to,run),hops=0;p._wsk=0;try{while(true){
  if(p._wsk>=2&&hops<4&&p.root.position.y<.6&&!((to.y||0)>2)){p._wsk=0;hops++;try{g.return()}catch(e){}g=null;ST.cornerHop=(ST.cornerHop||0)+1;
   const q=p.root.position,tx=to.x,tz=to.z;const r=fineSearch(q.x,q.z,(x,z)=>Math.hypot(x-tx,z-tz)<.3,(x,z)=>Math.hypot(x-tx,z-tz));
   if(r){const pts=smooth(r).reverse().slice(1);if(pts.length){if(!r.partial){pts[pts.length-1].x=tx;pts[pts.length-1].z=tz}yield* drive(p,fineWalk(p,pts,run));if(!r.partial)return}}
   g=W0(p,to,run);continue}
  const rr=g.next();if(rr.done)return;p._wAct=G.simT;yield}}finally{if(g)try{g.return()}catch(e){}}}
function* drive(p,g){try{while(true){const r=g.next();if(r.done)return;p._wAct=G.simT;yield}}finally{try{g.return()}catch(e){}}}
function finish(p){p.v=0;S.play(p,p.carry?'Walk_Carry':'Idle')}
// ---------- 세워 둔 차 둘레 통로 걷기 (타고 내리기·차 옆/뒤 작업 공통: 수거차·식자재차·소방차) ----------
// 차가 사람에게 단단해진 뒤, 일반 걷기는 세밀 길(벽만 봄)이 차를 가로질러 그려져 차 뒤에 끼고, 기다리다 운전석으로 순간이동하던 문제.
// → 차 상자(+여유 VM) 둘레 직사각형 통로(차 옆 통로)를 따라 걷는 길을 직접 만듦. 벽·다른 차에 막힌 쪽은 반대쪽으로 돎.
//   멀리서 오면 먼저 일반 걷기로 둘레의 가장 가까운 점까지(차를 안 가로지르는 쪽). 성공하면 true(목표 0.15m 안), 끝내 못 가면 false — 절대 순간이동 안 함.
const VM=.55;
function vRing(o){const b=vehBox(o);if(!b)return null;o.updateMatrixWorld(true);const c=Math.cos(o.rotation.y),s=Math.sin(o.rotation.y),P=o.position;
 const x0=b.x0-VM,x1=b.x1+VM,z0=b.z0-VM,z1=b.z1+VM,Wd=x1-x0,Hd=z1-z0,per=2*(Wd+Hd);
 const toL=(x,z)=>{const dx=x-P.x,dz=z-P.z;return [dx*c-dz*s,dx*s+dz*c]},toW=(lx,lz)=>({x:P.x+lx*c+lz*s,z:P.z-lx*s+lz*c,esc:false});
 const uOf=(lx,lz)=>lz===z0?lx-x0:lx===x1?Wd+(lz-z0):lz===z1?Wd+Hd+(x1-lx):2*Wd+Hd+(z1-lz);
 const atU=u=>{u=((u%per)+per)%per;if(u<Wd)return [x0+u,z0];u-=Wd;if(u<Hd)return [x1,z0+u];u-=Hd;if(u<Wd)return [x1-u,z1];u-=Wd;return [x0,z1-u]};
 const proj=(lx,lz)=>{const cx=Math.max(x0,Math.min(x1,lx)),cz=Math.max(z0,Math.min(z1,lz));if(cx!==lx||cz!==lz)return [cx,cz];const d=[lx-x0,x1-lx,lz-z0,z1-lz];let k=0;for(let i=1;i<4;i++)if(d[i]<d[k])k=i;return k===0?[x0,lz]:k===1?[x1,lz]:k===2?[lx,z0]:[lx,z1]};
 const outD=(lx,lz)=>{const dx=Math.max(x0-lx,0,lx-x1),dz=Math.max(z0-lz,0,lz-z1);return Math.hypot(dx,dz)};
 return {b,toL,toW,uOf,atU,proj,outD,per,cs:[0,Wd,Wd+Hd,2*Wd+Hd]}}
// 사람 몸이 지나갈 수 있나(벽·물건 사각형 + 다른 차) — 0.12m 간격
function vSegOK(ax,az,bx,bz,o){const L=Math.hypot(bx-ax,bz-az);const n=Math.max(1,Math.ceil(L/.12));for(let k=0;k<=n;k++){const t=k/n,x=ax+(bx-ax)*t,z=az+(bz-az)*t;if(!inStairBox(x,z)&&rSolid(x,z,.22))return false;for(const v of VEH)if(v.on&&v.o!==o&&inVeh(v,x,z,.3))return false}return true}
// 직선이 이 차 상자(+m)를 지나가나
function vCross(R0,ax,az,bx,bz,m){const b=R0.b;const [alx,alz]=R0.toL(ax,az),[blx,blz]=R0.toL(bx,bz);const L=Math.hypot(bx-ax,bz-az);const n=Math.max(1,Math.ceil(L/.1));
 for(let k=0;k<=n;k++){const t=k/n,lx=alx+(blx-alx)*t,lz=alz+(blz-alz)*t;if(lx>b.x0-m&&lx<b.x1+m&&lz>b.z0-m&&lz<b.z1+m)return true}return false}
// 출발 → 목표 길(점 목록). 차를 안 가로지르면 [목표], 아니면 둘레를 짧은 쪽(막히면 반대쪽)으로
function vPlan(p,o,to){const R0=vRing(o);if(!R0)return null;const q=p.root.position;
 if(!vCross(R0,q.x,q.z,to.x,to.z,.3))return {pts:[R0.toW(...R0.toL(to.x,to.z))],ring:false,R0};
 const [sl,sz]=R0.toL(q.x,q.z),[tl,tz]=R0.toL(to.x,to.z);const A=R0.proj(sl,sz),B=R0.proj(tl,tz);const uA=R0.uOf(A[0],A[1]),uB=R0.uOf(B[0],B[1]);let best=null;
 for(const d of [1,-1]){const du=d>0?(uB-uA+R0.per)%R0.per:(uA-uB+R0.per)%R0.per;const cs=R0.cs.map(cu=>[cu,d>0?(cu-uA+R0.per)%R0.per:(uA-cu+R0.per)%R0.per]).filter(e=>e[1]>1e-6&&e[1]<du-1e-6).sort((a,b)=>a[1]-b[1]);
  const L=[A,...cs.map(e=>R0.atU(e[0])),B].map(e=>R0.toW(e[0],e[1]));L.push(R0.toW(tl,tz));
  let ok=true,len=0,px=q.x,pz=q.z;for(const w of L){if(!vSegOK(px,pz,w.x,w.z,o))ok=false;len+=Math.hypot(w.x-px,w.z-pz);px=w.x;pz=w.z}
  const sc=len+(ok?0:1e6);if(!best||sc<best.sc)best={pts:L,sc,ok,ring:true,R0}}
 return best}
// 시간 제한 있는 일반 걷기(갈 수 없는 목표에서 영원히 걷는 시늉만 하지 않게) — 끝나면 그 자리에 섬
function* walkXc(p,to,run,cap){const g=walkX(p,to,run);let e=0;try{while(e<(cap||30)){if(g.next().done)return;e+=G.dt||0;yield}}finally{try{g.return()}catch(_){}finish(p)}}
function* vehWalk(p,o,to,opt){opt=opt||{};const q=p.root.position;to=new THREE.Vector3(to.x,0,to.z);p._vwT=G.simT;
 if(!o||!o.visible||!vehBox(o)){yield* walkXc(p,to,opt.run);return Math.hypot(q.x-to.x,q.z-to.z)<.3}
 for(let tr=0;tr<(opt.tries||4);tr++){let P=vPlan(p,o,to);if(!P){yield* walkXc(p,to,opt.run);return Math.hypot(q.x-to.x,q.z-to.z)<.3}
  if(P.ring&&!P.ok){/* 둘레 양쪽이 다 막힘(옆 차와 0.7m·벽) — 둘레로 억지로 비비지 않고 일반 걷기(격자에 세운 차가 찍혀 있음)로 */ST.vwBlocked=(ST.vwBlocked||0)+1;yield* walkXc(p,to,opt.run);if(Math.hypot(q.x-to.x,q.z-to.z)<.3)return true;let w=0;while(w<.8){w+=G.dt||0;yield}continue}
  // 멀리서 옴: 둘레 첫 점까지는 일반 걷기(차를 가로지르지 않는 쪽 점)
  const f=P.pts[0];if(Math.hypot(f.x-q.x,f.z-q.z)>3||!vSegOK(q.x,q.z,f.x,f.z,o)){yield* walkXc(p,new THREE.Vector3(f.x,0,f.z),opt.run);P=vPlan(p,o,to);if(!P)continue}
  // 목표가 둘레에서 멀면(3m 넘게) 둘레 마지막 점까지 직접, 나머지는 일반 걷기
  let pts=P.pts,tail=null;const last=pts[pts.length-1];if(pts.length>1){const pre=pts[pts.length-2];if(Math.hypot(last.x-pre.x,last.z-pre.z)>3||!vSegOK(pre.x,pre.z,last.x,last.z,o)){tail=last;pts=pts.slice(0,-1)}}
  else if(Math.hypot(last.x-q.x,last.z-q.z)>3){yield* walkXc(p,to,opt.run);if(Math.hypot(q.x-to.x,q.z-to.z)<.3)return true;continue}
  ST.vwalk=(ST.vwalk||0)+1;yield* drive(p,fineWalk(p,pts.map(e=>({x:e.x,z:e.z,esc:false})),opt.run));
  if(tail){yield* walkXc(p,to,opt.run)}finish(p);
  if(Math.hypot(q.x-to.x,q.z-to.z)<.15){q.x=to.x;q.z=to.z;return true}
  ST.vwRetry=(ST.vwRetry||0)+1;let w=0;while(w<.8){w+=G.dt||0;yield}}
 return false}
// 문 옆 자리(차 상자 옆면 밖 gap m, 차 로컬 앞뒤 lz) — side +1/-1 = 차 로컬 +x/-x 쪽
function vehDoor(o,side,lz,gap){const b=vehBox(o);const g=gap==null?.32:gap;const lx=side>0?(b?b.x1:1)+g:(b?b.x0:-1)-g;o.updateMatrixWorld(true);return o.localToWorld(new THREE.Vector3(lx,0,lz)).setY(0)}
// 타기: 문 옆까지 실제로 걸어간 뒤에만 true(문 쪽을 보고 잠깐 섬). 못 가면 다시 시도(순간이동 없음) — 최대 maxT초 뒤 false
function* vehBoard(p,o,door,opt){opt=opt||{};let t0=G.simT,said=false;while(true){if(yield* vehWalk(p,o,door,opt))break;if(!said&&opt.onStuck){said=true;opt.onStuck()}if(opt.maxT&&G.simT-t0>opt.maxT){ST.vbFail=(ST.vbFail||0)+1;return false}let w=0;while(w<1){w+=G.dt||0;yield}}
 lookAtP(p,o.position);let w=0;while(w<.45){w+=G.dt||0;yield}return true}
function lookAtP(p,v){if(S.lookAtP)S.lookAtP(p,v)}
// 세운 차 자리 둘레 사람 통로 검사(RULES: 1.2m) — 공용. 중심(cx,cz)·방향 ry·차 반폭 hw·앞 zf·뒤 zb(로컬) → 네 면(L=-x, R=+x, F=앞, B=뒤)에서 벽·물건(사각형)까지 거리(최대 3m, 0.1m 간격)
function spotClear(cx,cz,ry,hw,zf,zb){buildRects();const c=Math.cos(ry),s=Math.sin(ry);const W=(lx,lz)=>[cx+lx*c+lz*s,cz-lx*s+lz*c];const so=(x,z)=>!inStairBox(x,z)&&rSolid(x,z,WR);
 const side=k=>{let mn=9;const pts=(k==='L'||k==='R')?[...Array(9)].map((_,i)=>[(k==='L'?-1:1)*hw,-zb+(zf+zb)*i/8,(k==='L'?-1:1),0]):[...Array(5)].map((_,i)=>[-hw+2*hw*i/4,k==='F'?zf:-zb,0,k==='F'?1:-1]);
  for(const [lx,lz,dx,dz] of pts){let d=0;for(;d<3;d+=.1){const [x,z]=W(lx+dx*(d+.05),lz+dz*(d+.05));if(so(x,z))break}mn=Math.min(mn,d)}return +mn.toFixed(1)};
 return {L:side('L'),R:side('R'),F:side('F'),B:side('B')}}
CROWD.spotClear=spotClear;CROWD.vehWalk=vehWalk;CROWD.vehBoard=vehBoard;CROWD.vehDoor=vehDoor;CROWD.vehBox=vehBox;
S.walk=walkX;CROWD.walk0=W0;CROWD.navPrep=()=>{buildRects();comp()};CROWD._dbg={segBlocked,solidG,routeFrom,rSolid};CROWD.staticBlocked=(i,j)=>i>=0&&j>=0&&i<GW0&&j*GW0<S.gridP.length&&!S.free(S.gridP,i,j)&&!VCELL.has(j*GW0+i);CROWD.vehInside=(x,z,m)=>{for(const v of VEH)if(v.on&&inVeh(v,x,z,m||0))return v;return null};CROWD.boarding=boarding;CROWD.solidAt=(x,z)=>{buildRects();return !inStairBox(x,z)&&solidR(x,z)};CROWD.gridOK=gridOK;CROWD.routeTo=routeTo;
})();
